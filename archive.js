/* Tanzim Drafts · permanent archive + date selector (Today / previous dates / All)
 * Adds a date selector to Post Drafts, UI and Reply Drafts.
 *  - Today: the live board, unchanged.
 *  - A previous date: that day's saved content from archive/days/<date>.json (read-only view).
 *  - All: one page, newest day first, with a header per day (Today · …, Yesterday · …, Weekday, Mon DD, YYYY).
 * Archive files are append-only per day; nothing here deletes or rewrites them.
 */
(function () {
  "use strict";
  if (window.__tdArchiveLoaded) return;
  window.__tdArchiveLoaded = true;

  var TABS = {
    posts: { panel: "#hg-view-posts", label: "Post Drafts" },
    previews: { panel: "#hg-view-previews", label: "UI" },
    replies: { panel: "#hg-view-replies", label: "Reply Drafts" }
  };
  var STORE_KEY = "tanzim_drafts_archive-date";
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var ACCENT = { 1: "#F57F34", 2: "#FF4D4D", 3: "#AB62EA", 4: "#4D4DFF", 5: "#57C4A8", 6: "#E85D9F", 7: "#F2C94C", 8: "#2DB6F5", 9: "#9BCB3C", 10: "#C98A5B" };
  var DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

  var state = {
    boardDate: window.__BOARD_DATE__ || "2026-12-24",
    days: {},          // date -> {posts, ui, replies} flags from index
    dayData: {},       // date -> loaded day json (promise)
    live: { ui: null, replies: null },
    sel: { posts: "today", previews: "today", replies: "today" },
    sig: { posts: "", previews: "", replies: "" },
    todayHeader: null
  };

  function dhakaToday() {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()); }
    catch (e) { return state.boardDate; }
  }
  function shift(date, n) {
    var d = new Date(date + "T12:00:00+06:00");
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date(d.getTime() + n * 864e5));
  }
  function parts(date) { var p = date.split("-").map(Number); return { y: p[0], m: p[1], d: p[2] }; }
  function weekday(date) { return WD[new Date(date + "T12:00:00+06:00").getUTCDay()]; }
  function longDate(date) { var p = parts(date); return weekday(date) + ", " + MON[p.m - 1] + " " + p.d + ", " + p.y; }
  function shortDate(date) { var p = parts(date); return weekday(date) + ", " + MON[p.m - 1] + " " + p.d; }
  function dayHeaderText(date) {
    var t = dhakaToday();
    if (date === t) return "Today · " + longDate(date);
    if (date === shift(t, -1)) return "Yesterday · " + longDate(date);
    return longDate(date);
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function linkify(s) {
    return esc(s).replace(/https?:\/\/[^\s<]+/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener noreferrer" class="hg-ctx-link">' + u + "</a>"; });
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function getJSON(url) {
    return fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "v=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function lsJSON(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key) || "null"); return v == null ? fallback : v; } catch (e) { return fallback; } }

  /* ---------- data ---------- */
  function loadIndex() {
    return getJSON("./archive/index.json").then(function (idx) {
      var days = {};
      if (idx && idx.days && typeof idx.days === "object") {
        Object.keys(idx.days).forEach(function (d) { if (DAY_RE.test(d)) days[d] = idx.days[d] || {}; });
      }
      state.days = days;
    });
  }
  function loadDay(date) {
    if (!state.dayData[date]) {
      state.dayData[date] = state.days[date] ? getJSON("./archive/days/" + date + ".json").then(function (d) { return d || {}; }) : Promise.resolve({});
    }
    return state.dayData[date];
  }
  function loadLive() {
    return Promise.all([
      getJSON("./showcase-img/previews-library.json").then(function (d) { state.live.ui = d && Array.isArray(d.items) ? d.items : []; }),
      getJSON("./reply-drafts/cards.json").then(function (d) { state.live.replies = Array.isArray(d) ? d : (d && Array.isArray(d.cards) ? d.cards : []); })
    ]);
  }

  // Merge: archive copy first, then live files fill anything the archive does not have yet.
  function uiForDate(date) {
    return loadDay(date).then(function (day) {
      var out = [], seen = {};
      (Array.isArray(day.ui) ? day.ui : []).forEach(function (it) { if (it && it.id && !seen[it.id]) { seen[it.id] = 1; out.push(it); } });
      (state.live.ui || []).forEach(function (it) { if (it && it.id && String(it.date || state.boardDate) === date && !seen[it.id]) { seen[it.id] = 1; out.push(it); } });
      var del = lsJSON("tanzim_drafts_ip-deleted-v2", []);
      if (Array.isArray(del) && del.length) out = out.filter(function (it) { return del.indexOf(it.id) < 0 && del.indexOf(String(it.src || "").replace(/^\.\//, "")) < 0; });
      return out;
    });
  }
  function replyDay(c) {
    var d = String(c.dateAdded || c.addedAt || "").slice(0, 10);
    if (DAY_RE.test(d)) return d;
    var p = String(c.post && c.post.postedAt || "").slice(0, 10);
    return DAY_RE.test(p) ? p : state.boardDate;
  }
  function rid(c) { var m = String(c.xUrl || c.url || "").match(/status\/(\d+)/); return String(c.id || (m ? m[1] : c.xUrl || "")); }
  function repliesForDate(date) {
    return loadDay(date).then(function (day) {
      var out = [], seen = {};
      (Array.isArray(day.replies) ? day.replies : []).forEach(function (c) { var k = rid(c); if (c && k && !seen[k]) { seen[k] = 1; out.push(c); } });
      (state.live.replies || []).forEach(function (c) { var k = rid(c); if (c && k && replyDay(c) === date && !seen[k]) { seen[k] = 1; out.push(c); } });
      var st = lsJSON("tanzim_drafts_replies", null);
      if (st && st.items) out = out.filter(function (c) { return !(st.items[rid(c)] && st.items[rid(c)].dismissed); });
      return out;
    });
  }
  function postsForDate(date) {
    return loadDay(date).then(function (day) {
      if (day.posts && Array.isArray(day.posts.rows)) return day.posts;
      if (Array.isArray(day.posts)) return { rows: day.posts, ratings: {}, context: {} };
      return null;
    });
  }

  // Dates that have content for a tab, newest first. The live board date always counts for posts.
  function liveDateFor(tab) {
    if (tab === "previews" && Array.isArray(state.live.ui) && state.live.ui.length) {
      var best = "";
      state.live.ui.forEach(function (it) {
        var d = String(it && it.date || "");
        if (DAY_RE.test(d) && d > best) best = d;
      });
      if (best) return best;
    }
    return state.boardDate;
  }
  function datesForTab(tab) {
    var set = {};
    Object.keys(state.days).forEach(function (d) { var f = state.days[d] || {}; var k = tab === "previews" ? "ui" : tab;
        var known = ("posts" in f) || ("ui" in f) || ("replies" in f);
        if (known ? f[k] === true : true) set[d] = 1; });
    if (tab === "previews") (state.live.ui || []).forEach(function (it) { var d = String(it && it.date || state.boardDate); if (DAY_RE.test(d)) set[d] = 1; });
    if (tab === "replies") (state.live.replies || []).forEach(function (c) { if (c) set[replyDay(c)] = 1; });
    set[liveDateFor(tab)] = 1;
    return Object.keys(set).sort().reverse();
  }
  function currentDate() { var t = dhakaToday(); return t > state.boardDate ? t : state.boardDate; }

  /* ---------- selector ---------- */
  function buildSelector(tab) {
    var wrap = el("div", "td-arch-bar");
    wrap.setAttribute("data-td-arch-tab", tab);
    var lab = el("label", "td-arch-label");
    lab.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span>Date</span>';
    var sel = el("select", "td-arch-select");
    sel.setAttribute("aria-label", TABS[tab].label + " date");
    lab.appendChild(sel);
    var count = el("span", "td-arch-count");
    wrap.appendChild(lab); wrap.appendChild(count);
    sel.addEventListener("change", function () {
      state.sel[tab] = sel.value;
      try { var s = lsJSON(STORE_KEY, {}); s[tab] = sel.value; localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
      render(tab, true);
    });
    return wrap;
  }
  function fillSelector(tab, bar) {
    var sel = bar.querySelector("select");
    var dates = datesForTab(tab);
    var live = liveDateFor(tab);
    var cur = currentDate();
    var opts = ['<option value="today">Today</option>'];
    dates.forEach(function (d) {
      if (d >= cur && d === live) return; // live day is "Today"
      if (d > cur) return;
      if (d === cur && d !== live) { opts.push('<option value="' + d + '">' + esc(shortDate(d)) + "</option>"); return; }
      opts.push('<option value="' + d + '">' + esc(shortDate(d) + ", " + parts(d).y) + "</option>");
    });
    opts.push('<option value="all">All</option>');
    var html = opts.join("");
    if (sel.getAttribute("data-opts") !== html) { sel.innerHTML = html; sel.setAttribute("data-opts", html); }
    var want = state.sel[tab];
    if (![].some.call(sel.options, function (o) { return o.value === want; })) { want = "today"; state.sel[tab] = want; }
    if (sel.value !== want) sel.value = want;
    var n = dates.length;
    bar.querySelector(".td-arch-count").textContent = n + (n === 1 ? " day" : " days") + " saved";
  }

  /* ---------- renderers for archived days ---------- */
  function scoreColor(s) { return s >= 8 ? "#7cda6a" : s >= 6.5 ? "#f0b429" : "#f0716b"; }
  function renderPosts(data, date) {
    var box = el("div", "td-arch-posts");
    if (!data || !data.rows || !data.rows.length) { box.appendChild(el("div", "td-arch-empty", "No post drafts saved for this day.")); return box; }
    var ratings = data.ratings || {}, ctx = data.context || {};
    data.rows.forEach(function (r) {
      var slot = String(r.Slot || "");
      var sec = el("section", "hg-slot td-arch-slot");
      sec.setAttribute("data-slot-id", slot);
      sec.style.setProperty("--slot-accent", ACCENT[(Number(slot) - 1) % 10 + 1] || "#818cf8");
      var c = ctx[slot];
      var head = '<div class="hg-slot-header"><div class="hg-slot-title-group"><span class="hg-slot-num">' + esc(slot) + '</span><span class="hg-slot-heading">Slot ' + esc(slot) + " · " + esc(r.Post || "") + "</span></div></div>" +
        '<div class="hg-slot-meta"><span>' + esc(r.Type || "") + "</span>" +
        (c && c.text ? '<span class="td-arch-ctxwrap"><button type="button" class="hg-bang hg-context-trigger td-arch-ctxbtn" aria-expanded="false" aria-label="News context for slot ' + esc(slot) + '">!</button><div class="hg-tooltip hg-ctx-tip td-arch-ctx" hidden role="dialog" aria-label="News context"><div style="color: var(--hg-ink); font-weight: 700; margin-bottom: 4px;">News context</div><div style="white-space: pre-wrap;">' + linkify(c.text) + '</div><button type="button" class="hg-button hg-copy-button td-arch-copy" data-copy="' + esc(c.text) + '" style="margin-top: 8px;">Copy</button></div></span>' : "") +
        "<span>· " + esc(r.Status || "Drafted") + " · " + esc(shortDate(date)) + "</span></div>";
      var cards = [["Draft 1", "D", "Draft", "hg-card hg-card--draft"], ["Variant 1", "V1", "V1", "hg-card"], ["Variant 2", "V2", "V2", "hg-card"], ["Variant 3", "V3", "V3", "hg-card"], ["Variant 4", "V4", "V4", "hg-card"]];
      var grid = '<div class="hg-card-grid">';
      cards.forEach(function (k) {
        var text = r[k[0]];
        if (!text) return;
        var rt = ratings[slot + "-" + k[1]];
        grid += '<div class="' + k[3] + ' td-arch-card"><div class="hg-card-head"><div class="hg-card-id"><span class="hg-card-label">' + k[2] + "</span>" +
          (rt && rt.score != null ? '<span><span class="hg-score td-arch-score" title="' + esc(rt.why || "") + '" style="color:' + scoreColor(Number(rt.score)) + '">' + esc(rt.score) + "/10</span></span>" : "") +
          '</div></div><div class="hg-card-text">' + esc(text) + '</div><div class="hg-card-footer">' +
          '<a class="hg-post-link" href="https://x.com/intent/post?text=' + encodeURIComponent(text) + '" target="_blank" rel="noopener noreferrer">Post on X</a>' +
          '<button type="button" class="hg-button hg-copy-button td-arch-copy" data-copy="' + esc(text) + '">Copy</button></div></div>';
      });
      sec.innerHTML = head + grid + "</div>";
      box.appendChild(sec);
    });
    return box;
  }
  function uiSrc(s) { s = String(s || "").replace(/^\.\//, ""); return /^https?:/.test(s) ? s : "./" + s; }
  function renderUI(items, date) {
    var grid = el("div", "hg-ip-grid td-arch-ui");
    if (!items.length) { grid.appendChild(el("div", "td-arch-empty", "No UI designs saved for this day.")); return grid; }
    items = items.slice().sort(function (a, b) { return (Number(a.todaySlot) || 99) - (Number(b.todaySlot) || 99); });
    items.forEach(function (it, i) {
      var art = el("article", "hg-ip-item td-arch-uitem" + (it.kind === "slide-set" ? " hg-ip-slideset" : it.kind === "ui" ? " hg-ip-ui" : ""));
      var slot = it.slot || ("UI Slot " + (it.todaySlot || i + 1));
      var p = parts(date);
      var head = '<div class="hg-ip-head"><span class="hg-ip-idx">' + String(i + 1).padStart(2, "0") + '</span><span class="hg-ip-title">' + esc(it.title || slot) + '</span><span class="hg-ip-pill">' + esc(slot) + '</span><span class="hg-ip-pill hg-ip-date">' + MON[p.m - 1] + " " + p.d + "</span>" +
        '<span class="hg-ip-tools"><button type="button" class="hg-ip-iconbtn td-arch-uictxbtn" aria-expanded="false" title="Captions & context" aria-label="Captions and context for ' + esc(it.title || slot) + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M12 11v5.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor"/></svg></button>' +
        (Array.isArray(it.slides) && it.slides.length > 1
          ? '<button type="button" class="hg-ip-ctl hg-ip-dlall td-arch-dlall" data-slides="' + esc(JSON.stringify(it.slides.map(function (sl) { return uiSrc(sl.src || sl.url); }))) + '" data-title="' + esc(it.title || slot) + '" title="Download all ' + it.slides.length + ' slides as one ZIP" aria-label="Download all slides of ' + esc(it.title || slot) + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="td-arch-dlall-txt">Download all</span></button>'
          : '<a class="hg-ip-iconbtn hg-ip-dl" href="' + esc(uiSrc(it.src || it.url)) + '" download title="Download" aria-label="Download ' + esc(it.title || slot) + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></a>') +
        '</span></div>';
      var media;
      if (it.kind === "slide-set" && Array.isArray(it.slides) && it.slides.length) {
        media = '<div class="hg-ip-slidestrip" role="list">' + it.slides.map(function (s, j) {
          return '<div class="hg-ip-slide" role="listitem"><button type="button" class="hg-ip-slidebtn td-arch-zoom" data-src="' + esc(uiSrc(s.src || s.url)) + '"><img src="' + esc(uiSrc(s.src || s.url)) + '" alt="' + esc((it.title || slot) + " · " + (s.title || "Slide " + (j + 1))) + '" loading="lazy" decoding="async"></button><div class="hg-ip-slidebar"><span class="hg-ip-slideno">' + String(s.index || j + 1).padStart(2, "0") + "</span></div></div>";
        }).join("") + "</div>";
      } else {
        media = '<button type="button" class="hg-ip-imgbtn td-arch-zoom" data-src="' + esc(uiSrc(it.src || it.url)) + '"><img class="hg-ip-img" src="' + esc(uiSrc(it.src || it.url)) + '" alt="' + esc(it.title || slot) + '" loading="lazy" decoding="async"></button>';
      }
      var caps = Array.isArray(it.captions) ? it.captions : [];
      var shorts = Array.isArray(it.shortCaptions) ? it.shortCaptions.filter(function (c) { return typeof c === "string" && c.trim(); }) : [];
      var prompt = typeof it.commentPrompt === "string" ? it.commentPrompt : "";
      var shortHtml = (shorts.length || prompt) ? '<div class="hg-ip-short">' +
        (shorts.length ? '<div class="hg-ip-ctx-title">Short captions (' + shorts.length + ')</div><ol class="hg-ip-cap-list">' + shorts.map(function (c, k) {
          return '<li class="hg-ip-cap hg-ip-short-cap"><div class="hg-ip-cap-head"><span class="hg-ip-cap-label">Caption ' + (k + 1) + '</span><button type="button" class="hg-ip-cap-copy td-arch-copy" data-copy="' + esc(c) + '" aria-label="Copy short caption ' + (k + 1) + ' of ' + esc(slot) + '">Copy</button></div><div class="hg-ip-cap-text">' + esc(c) + "</div></li>";
        }).join("") + "</ol>" : "") +
        (prompt ? '<div class="hg-ip-prompt"><div class="hg-ip-cap-head hg-ip-prompt-head"><span class="hg-ip-ctx-title hg-ip-prompt-title">Prompt for comments</span><button type="button" class="hg-ip-cap-copy td-arch-copy" data-copy="' + esc(prompt) + '" aria-label="Copy prompt for comments of ' + esc(slot) + '">Copy prompt</button></div><div class="hg-ip-prompt-text">' + esc(prompt) + "</div></div>" : "") +
        "</div>" : "";
      var ctxHtml = '<div class="hg-ip-ctx td-arch-uictx" hidden role="region" aria-label="Caption drafts and context for ' + esc(slot) + '">' + shortHtml +
        (caps.length ? '<div class="hg-ip-caps"><div class="hg-ip-ctx-title">' + esc(slot) + ' · Caption drafts</div><ol class="hg-ip-cap-list">' + caps.map(function (cp) {
          return '<li class="hg-ip-cap"><div class="hg-ip-cap-head"><span class="hg-ip-cap-label">' + esc(cp.label || "Caption") + "</span>" + (cp.score != null ? '<span class="hg-ip-cap-score" style="color:' + scoreColor(Number(cp.score)) + '">' + esc(cp.score) + "/10</span>" : "") + '<button type="button" class="hg-ip-cap-copy td-arch-copy" data-copy="' + esc(cp.text) + '">Copy</button></div><div class="hg-ip-cap-text">' + esc(cp.text) + "</div></li>";
        }).join("") + "</ol></div>" : "") +
        '<div class="hg-ip-ctx-title">' + esc(slot) + " · Context &amp; links · " + MON[p.m - 1] + " " + p.d + '</div><div class="hg-ip-ctx-text">' + linkify(it.context || "") + '</div><div class="hg-ip-ctx-actions">' +
        (it.context ? '<button type="button" class="hg-button hg-copy-button td-arch-copy" data-copy="' + esc(it.context) + '">Copy context</button>' : "") +
        (it.figmaUrl ? '<a class="hg-button hg-ip-figma" href="' + esc(it.figmaUrl) + '" target="_blank" rel="noopener noreferrer">Open in Figma</a>' : "") +
        '<a class="hg-button" href="' + esc(uiSrc(it.src || it.url)) + '" target="_blank" rel="noopener noreferrer">Open image</a></div></div>';
      art.innerHTML = head + media + ctxHtml;
      grid.appendChild(art);
    });
    return grid;
  }
  function fmtNum(n) { n = Number(n) || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K" : String(n); }
  function mdLite(src) {
    return String(src || "").split(/\n{2,}/).map(function (para) {
      var h = esc(para.trim()).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
      var isH = /^\*\*[^*]+\*\*$/.test(para.trim());
      return '<p' + (isH ? ' class="rd-h"' : "") + ">" + h + "</p>";
    }).join("");
  }
  function renderReplies(cards, date) {
    var list = el("div", "rf-list td-arch-replies");
    if (!cards.length) { list.appendChild(el("div", "td-arch-empty", "No reply drafts saved for this day.")); return list; }
    cards.forEach(function (c) {
      var post = c.post || {};
      var url = c.xUrl || c.url || "#";
      var art = el("article", "rf-item td-arch-ritem");
      art.setAttribute("data-rd-id", rid(c));
      var metrics = [["replies", post.replies], ["reposts", post.reposts], ["likes", post.likes], ["bookmarks", post.bookmarks], ["views", post.views]].map(function (m) {
        return '<span class="rf-metric" title="' + (Number(m[1]) || 0) + " " + m[0] + '"><span>' + fmtNum(m[1]) + "</span></span>";
      }).join("");
      art.innerHTML = '<div class="rf-post"><div class="rf-avatar-col"><span class="rf-avatar" aria-hidden="true"><span>' + esc(String(post.name || "?").charAt(0)) + "</span>" + (post.avatar ? '<img src="' + esc(uiSrc(post.avatar)) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : "") + "</span></div>" +
        '<div class="rf-main"><div class="rf-head"><span class="rf-name">' + esc(post.name || "") + '</span><span class="rf-handle">@' + esc(post.handle || "") + '</span><span class="rf-dot" aria-hidden="true">·</span><a class="rf-time" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(shortDate(date)) + "</a>" +
        '<span class="rf-actions">' + (c.breakdown ? '<button type="button" class="rf-grok td-arch-grok" aria-expanded="false" title="Explain this post (Grok breakdown)" aria-label="Show breakdown for @' + esc(post.handle || "") + '\'s post"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>' : "") +
        '<a class="rf-icobtn rf-open" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" title="Open on X" aria-label="Open post on X"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></a></span></div>' +
        '<div class="rf-text">' + esc(post.text || "") + '</div><div class="rf-metrics">' + metrics + "</div>" +
        (c.breakdown ? '<div class="rf-grok-panel td-arch-bd" hidden><div class="rf-grok-head"><span class="rf-grok-title">Breakdown</span><span class="rf-grok-sub">· @' + esc(post.handle || "") + '</span><span class="rf-grok-tools"><button type="button" class="rf-copy td-arch-copy" data-copy="' + esc(c.breakdown) + '">Copy breakdown</button></span></div><div class="rf-grok-body"><div class="rd-md">' + mdLite(c.breakdown) + "</div></div></div>" : "") +
        "</div></div>";
      list.appendChild(art);
    });
    return list;
  }
  function contentFor(tab, date) {
    if (tab === "posts") return postsForDate(date).then(function (d) { return renderPosts(d, date); });
    if (tab === "previews") return uiForDate(date).then(function (d) { return renderUI(d, date); });
    return repliesForDate(date).then(function (d) { return renderReplies(d, date); });
  }

  /* ---------- layout ---------- */
  function panelOf(tab) { return document.querySelector(TABS[tab].panel); }
  function ensureBar(tab) {
    var panel = panelOf(tab);
    if (!panel) return null;
    var bar = panel.querySelector(':scope > .td-arch-bar');
    if (!bar) {
      bar = buildSelector(tab);
      var anchor = tab === "posts" ? panel.querySelector(":scope > .hg-toolbar-primary") : panel.firstChild;
      if (tab === "posts" && anchor) panel.insertBefore(bar, anchor);
      else panel.insertBefore(bar, panel.firstChild);
    }
    fillSelector(tab, bar);
    return bar;
  }
  function ensureHost(tab, bar) {
    var panel = panelOf(tab);
    var host = panel.querySelector(":scope > .td-arch-host");
    if (!host) { host = el("div", "td-arch-host"); host.setAttribute("data-td-arch-host", tab); }
    if (panel.lastChild !== host) panel.appendChild(host);
    return host;
  }
  function dayHeader(date, tab, extra) {
    var h = el("div", "td-arch-day");
    h.setAttribute("data-td-arch-date", date);
    h.innerHTML = '<span class="td-arch-day-title">' + esc(dayHeaderText(date)) + "</span>" + (extra ? '<span class="td-arch-day-sub">' + esc(extra) + "</span>" : "");
    return h;
  }
  function setLiveHidden(tab, hide) {
    var panel = panelOf(tab);
    if (panel) panel.classList.toggle("td-arch-hide-live", !!hide);
  }
  function placeTodayHeader(tab, show) {
    var panel = panelOf(tab);
    if (!panel) return;
    var old = panel.querySelector(".td-arch-day-today");
    panel.querySelectorAll(".td-arch-day-today").forEach(function (n, i) { if (i > 0) n.remove(); });
    if (!show) { if (old) old.remove(); return; }
    var live = liveDateFor(tab);
    var h = old || dayHeader(live, tab);
    h.setAttribute("data-td-arch-date", live);
    h.classList.add("td-arch-day-today");
    var title = h.querySelector(".td-arch-day-title");
    if (title.textContent !== dayHeaderText(live)) title.textContent = dayHeaderText(live);
    var target = null;
    if (tab === "posts") target = panel.querySelector(":scope > .hg-slot");
    else if (tab === "previews") { var ip = panel.querySelector(".hg-ip"); target = ip; }
    else { var ws = panel.querySelector(".rf-workspace"); target = ws; }
    if (!target) return;
    if (tab === "posts") { if (target.previousSibling !== h) target.parentNode.insertBefore(h, target); }
    else { if (target.firstChild !== h) target.insertBefore(h, target.firstChild); }
  }
  // UI live grid shows every date in the library; keep only the live day's items visible on Today.
  function filterLiveUI(onlyLiveDay) {
    var items = document.querySelectorAll("#hg-view-previews .hg-ip-grid:not(.td-arch-ui) > .hg-ip-item");
    if (!items.length || !state.live.ui) return;
    var live = liveDateFor("previews");
    var byTitle = {};
    state.live.ui.forEach(function (it) { if (it && it.title) byTitle[String(it.title).trim()] = String(it.date || state.boardDate); });
    items.forEach(function (a) {
      var t = a.querySelector(".hg-ip-title");
      var d = t ? byTitle[t.textContent.trim()] : null;
      var hide = onlyLiveDay && d && d !== live;
      a.classList.toggle("td-arch-otherday", !!hide);
    });
  }

  function render(tab, force) {
    var bar = ensureBar(tab);
    if (!bar) return;
    var host = ensureHost(tab, bar);
    var sel = state.sel[tab];
    var dates = datesForTab(tab);
    var live = liveDateFor(tab);
    var sig = sel + "|" + dates.join(",") + "|" + live;
    if (!force && host.getAttribute("data-sig") === sig && host.isConnected) {
      if (sel === "all") placeTodayHeader(tab, true);
      if (tab === "previews") filterLiveUI(sel === "today" || sel === "all" || sel === live);
      return;
    }
    host.setAttribute("data-sig", sig);
    var token = (host._tok = (host._tok || 0) + 1);

    if (sel === "today") {
      var nw0 = panelOf(tab).querySelector(":scope > .td-arch-newer"); if (nw0) nw0.remove();
      setLiveHidden(tab, false);
      placeTodayHeader(tab, false);
      host.innerHTML = "";
      host.hidden = true;
      if (tab === "previews") filterLiveUI(true);
      return;
    }
    host.hidden = false;
    if (sel === "all") {
      var nw1 = panelOf(tab).querySelector(":scope > .td-arch-newer"); if (nw1) nw1.remove();
      setLiveHidden(tab, false);
      placeTodayHeader(tab, true);
      if (tab === "previews") filterLiveUI(true);
      var older = dates.filter(function (d) { return d !== live; });
      host.innerHTML = "";
      if (!older.length) { host.appendChild(el("div", "td-arch-note", "No earlier days yet. New days are added here automatically and stay until you remove them.")); return; }
      Promise.all(older.map(function (d) { return contentFor(tab, d).then(function (node) { return { d: d, node: node }; }); })).then(function (res) {
        if (host._tok !== token) return;
        host.innerHTML = "";
        // newest first overall: days newer than the live board day go above it
        var newer = res.filter(function (r) { return r.d > live; });
        var past = res.filter(function (r) { return r.d < live; });
        function add(r) { var g = el("section", "td-arch-group"); g.setAttribute("data-td-arch-date", r.d); g.appendChild(dayHeader(r.d, tab)); g.appendChild(r.node); return g; }
        past.forEach(function (r) { host.appendChild(add(r)); });
        if (newer.length) {
          var top = panelOf(tab).querySelector(":scope > .td-arch-newer");
          if (!top) { top = el("div", "td-arch-newer"); }
          top.innerHTML = "";
          newer.forEach(function (r) { top.appendChild(add(r)); });
          if (bar.nextSibling !== top) bar.parentNode.insertBefore(top, bar.nextSibling);
          if (top.nextSibling !== host) top.parentNode.insertBefore(host, top.nextSibling);
        }
      });
      return;
    }
    // specific date
    var nw = panelOf(tab).querySelector(":scope > .td-arch-newer"); if (nw) nw.remove();
    if (sel === live) { // live day chosen explicitly
      setLiveHidden(tab, false); placeTodayHeader(tab, false); host.innerHTML = ""; host.hidden = true; if (tab === "previews") filterLiveUI(true); return;
    }
    setLiveHidden(tab, true);
    placeTodayHeader(tab, false);
    host.innerHTML = "";
    var g = el("section", "td-arch-group");
    g.setAttribute("data-td-arch-date", sel);
    g.appendChild(dayHeader(sel, tab, "Archived · read-only"));
    host.appendChild(g);
    contentFor(tab, sel).then(function (node) { if (host._tok === token) g.appendChild(node); });
  }

  /* ---------- interactions on archived content ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".td-arch-copy, .td-arch-ctxbtn, .td-arch-uictxbtn, .td-arch-zoom, .td-arch-grok, .td-arch-lb");
    if (!t) return;
    if (t.classList.contains("td-arch-copy")) {
      var txt = t.getAttribute("data-copy") || "";
      var done = function () { var o = t.textContent; t.textContent = "Copied"; setTimeout(function () { t.textContent = o; }, 1200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done); else done();
    } else if (t.classList.contains("td-arch-ctxbtn")) {
      var tip = t.parentNode.querySelector(".td-arch-ctx");
      var open = tip.hidden; tip.hidden = !open; t.setAttribute("aria-expanded", open ? "true" : "false");
    } else if (t.classList.contains("td-arch-uictxbtn")) {
      var box = t.closest(".td-arch-uitem").querySelector(".td-arch-uictx");
      var o2 = box.hidden; box.hidden = !o2; t.setAttribute("aria-expanded", o2 ? "true" : "false");
    } else if (t.classList.contains("td-arch-grok")) {
      var bd = t.closest(".td-arch-ritem").querySelector(".td-arch-bd");
      var o3 = bd.hidden; bd.hidden = !o3; t.setAttribute("aria-expanded", o3 ? "true" : "false");
    } else if (t.classList.contains("td-arch-zoom")) {
      var lb = el("div", "td-arch-lb");
      lb.innerHTML = '<img src="' + esc(t.getAttribute("data-src")) + '" alt="">';
      document.body.appendChild(lb);
    } else if (t.classList.contains("td-arch-lb")) {
      t.remove();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".td-arch-lb").forEach(function (n) { n.remove(); });
    document.querySelectorAll(".td-arch-ctx:not([hidden])").forEach(function (n) { n.hidden = true; });
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest && (e.target.closest(".td-arch-ctxwrap"))) return;
    document.querySelectorAll(".td-arch-ctx:not([hidden])").forEach(function (n) { n.hidden = true; });
  });

  /* ---------- Download all slides (ZIP) on archived multi-slide UI slots ---------- */
  var dlCrcTable = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function dlCrc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = dlCrcTable[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function dlZipStore(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    function rec(size, fields) { var b = new Uint8Array(size), v = new DataView(b.buffer), o = 0; fields.forEach(function (f) { if (f[0] === 2) v.setUint16(o, f[1], true); else v.setUint32(o, f[1] >>> 0, true); o += f[0]; }); return b; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), crc = dlCrc32(f.data), size = f.data.length;
      var local = rec(30, [[4, 0x04034b50], [2, 20], [2, 0x0800], [2, 0], [2, 0], [2, 0], [4, crc], [4, size], [4, size], [2, name.length], [2, 0]]);
      var cd = rec(46, [[4, 0x02014b50], [2, 20], [2, 20], [2, 0x0800], [2, 0], [2, 0], [2, 0], [4, crc], [4, size], [4, size], [2, name.length], [2, 0], [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]);
      parts.push(local, name, f.data); central.push(cd, name);
      offset += local.length + name.length + size;
    });
    var cdSize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var end = rec(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, cdSize], [4, offset], [2, 0]]);
    return new Blob(parts.concat(central, [end]), { type: "application/zip" });
  }
  function dlSlug(s) { return String(s || "slides").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "slides"; }
  function dlSave(blob, name) { var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 8000); }
  async function dlAllArchived(btn) {
    if (btn.disabled) return;
    var slides = [];
    try { slides = JSON.parse(btn.getAttribute("data-slides") || "[]"); } catch (e) { slides = []; }
    if (!slides.length) return;
    var label = btn.querySelector(".td-arch-dlall-txt") || btn;
    var orig = label.textContent;
    btn.disabled = true;
    label.textContent = "Zipping 0/" + slides.length + "\u2026";
    try {
      var files = [];
      for (var i = 0; i < slides.length; i++) {
        var src = slides[i];
        var res = await fetch(src, { cache: "force-cache" });
        if (!res.ok) throw new Error("slide " + res.status);
        var base = (String(src).split("/").pop() || "slide.png").split("?")[0] || "slide.png";
        files.push({ name: String(i + 1).padStart(2, "0") + "-" + base, data: new Uint8Array(await res.arrayBuffer()) });
        label.textContent = "Zipping " + (i + 1) + "/" + slides.length + "\u2026";
      }
      dlSave(dlZipStore(files), dlSlug(btn.getAttribute("data-title")) + "-slides.zip");
    } catch (err) {
      label.textContent = "Download failed";
      await new Promise(function (r) { setTimeout(r, 1800); });
    } finally {
      label.textContent = orig;
      btn.disabled = false;
    }
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".td-arch-dlall");
    if (!b) return;
    e.preventDefault();
    dlAllArchived(b);
  });

  /* ---------- boot ---------- */
  function tick() {
    Object.keys(TABS).forEach(function (tab) { try { render(tab, false); } catch (err) { if (window.console) console.warn("archive", err); } });
  }
  function start() {
    try { var s = lsJSON(STORE_KEY, {}); Object.keys(TABS).forEach(function (t) { if (typeof s[t] === "string") state.sel[t] = s[t]; }); } catch (e) {}
    Promise.all([loadIndex(), loadLive()]).then(function () {
      tick();
      var pending = false;
      var mo = new MutationObserver(function () {
        if (pending) return; pending = true;
        setTimeout(function () { pending = false; tick(); }, 120);
      });
      mo.observe(document.getElementById("root") || document.body, { childList: true, subtree: true });
      setInterval(function () { loadIndex().then(loadLive).then(function () { Object.keys(TABS).forEach(function (t) { state.sig[t] = ""; }); tick(); }); }, 60000);
    });
  }
  window.TanzimArchive = { reload: function () { state.dayData = {}; return loadIndex().then(loadLive).then(function () { Object.keys(TABS).forEach(function (t) { render(t, true); }); }); }, state: state };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
