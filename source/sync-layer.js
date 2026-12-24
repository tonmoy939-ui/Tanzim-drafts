(function () {
  'use strict';
  var date = '__DATE__', supabaseUrl = 'YOUR_SUPABASE_URL', apiKey = 'YOUR_SUPABASE_ANON_KEY';
  var prefix = 'tanzim_drafts_', suffix = '-' + date, keys = {}, pending = false, applying = false;
  var timer = null, inFlight = false, queued = false, lastRemote = '', destroyed = false;
  var remoteTable = supabaseUrl + '/rest/v1/board_state';
  var EDITS = 'tanzim_drafts_edits-' + date, EDIT_TIMES = 'tanzim_drafts_edit-times-' + date, activeEditor = null;
  function editMap(raw) {
    var out = Object.create(null), value;
    try { value = JSON.parse(raw || '{}'); } catch (_) { return out; }
    if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
    Object.keys(value).forEach(function (id) { if (/^\d+-(D|V\d+)$/.test(id)) out[id] = value[id]; });
    return out;
  }
  function editsChanged() { window.dispatchEvent(new Event('hg-edits-changed')); }
  window.__boardEditedText = function (id, original) {
    try { var m = editMap(localStorage.getItem(EDITS));
      return typeof m[id] === 'string' ? m[id] : original;
    } catch (_) { return original; }
  };
  // Merge per-card edit timestamps, so an offline device retains its newer edits.
  function mergeEdits(remote) {
    remote = remote || {};
    var local = editMap(localStorage.getItem(EDITS)), lt = editMap(localStorage.getItem(EDIT_TIMES));
    var incoming = editMap(remote[EDITS]), rt = editMap(remote[EDIT_TIMES]);
    var merged = Object.create(null), times = Object.create(null);
    Object.keys(local).concat(Object.keys(incoming)).forEach(function (id) {
      var useLocal = typeof local[id] === 'string' && (typeof incoming[id] !== 'string' || (Number(lt[id]) || 0) >= (Number(rt[id]) || 0));
      var text = useLocal ? local[id] : incoming[id];
      if (typeof text === 'string') { merged[id] = text; times[id] = Number(useLocal ? lt[id] : rt[id]) || 0; }
    });
    var raw = JSON.stringify(merged), traw = JSON.stringify(times);
    var changed = raw !== JSON.stringify(local);
    if (Object.keys(merged).length) {
      nativeSet.call(localStorage, EDITS, raw); nativeSet.call(localStorage, EDIT_TIMES, traw);
      keys[EDITS] = true; keys[EDIT_TIMES] = true;
    }
    if (changed) editsChanged();
    return raw !== JSON.stringify(incoming) || traw !== JSON.stringify(rt);
  }
  try { Object.keys(localStorage).forEach(function (key) { if (isBoardKey(key)) keys[key] = true; }); } catch (_) {}
  function isBoardKey(key) { return typeof key === 'string' && key.indexOf(prefix) === 0 && key.slice(-suffix.length) === suffix; }
  function blob() {
    var state = {};
    Object.keys(keys).forEach(function (key) { try { state[key] = localStorage.getItem(key); } catch (_) {} });
    return { version: 1, savedAt: new Date().toISOString(), state: state };
  }
  var indicator = document.createElement('div');
  indicator.id = 'hg-sync-status'; indicator.setAttribute('role', 'status'); indicator.setAttribute('aria-live', 'polite');
  indicator.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:1000;padding:5px 10px;border:1px solid #323a47;border-radius:999px;background:#11151cf2;color:#8e98aa;font:11px/1.4 Inter,system-ui,sans-serif;box-shadow:0 2px 12px #0005;pointer-events:none';
  function status(text, color) { indicator.textContent = text; indicator.style.color = color || '#8e98aa'; }
  function payload(body) { return JSON.stringify({ day: date, state: body, updated_at: new Date().toISOString() }); }
  function headers(prefer) { return { apikey: apiKey, Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json', Prefer: prefer }; }
  function storeRemote(body) {
    if (!body || typeof body.state !== 'object') return;
    applying = true;
    var editsAhead = false;
    try {
      editsAhead = mergeEdits(body.state);
      Object.keys(body.state).forEach(function (key) {
        if (!isBoardKey(key) || key === EDITS || key === EDIT_TIMES) return;
        var value = body.state[key];
        if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value);
        keys[key] = true;
      });
      if (body.savedAt) lastRemote = body.savedAt;
    } finally { applying = false; }
    if (editsAhead) schedule(600);
  }
  function save(keepalive) {
    if (destroyed && !keepalive) return Promise.resolve();
    clearTimeout(timer); timer = null;
    if (inFlight) { queued = true; return Promise.resolve(); }
    inFlight = true; pending = false;
    var body;
    status('Saving…');
    // Read before writing: retain edits made on another device since our last pull.
    return fetch(remoteTable + '?day=eq.' + encodeURIComponent(date) + '&select=state', {
      headers: headers(''), cache: 'no-store', keepalive: !!keepalive
    }).then(function (r) { if (!r.ok) throw new Error('Edit merge failed'); return r.json(); })
      .then(function (rows) {
        mergeEdits(rows[0] && rows[0].state && rows[0].state.state);
        body = blob();
        return fetch(remoteTable + '?on_conflict=day', {
      method: 'POST', headers: headers('resolution=merge-duplicates,return=minimal'),
      body: payload(body), keepalive: !!keepalive
    });
    }).then(function (response) {
      if (!response.ok) throw new Error('Sync failed: ' + response.status);
      lastRemote = body.savedAt; status('Synced ✓', '#57C4A8');
    }).catch(function () { pending = true; status('Offline – saved locally', '#EA9A62'); })
      .then(function () { inFlight = false; if (queued) { queued = false; schedule(0); } });
  }
  function schedule(delay) {
    if (applying) return;
    pending = true; status('Saving…');
    clearTimeout(timer); timer = setTimeout(function () { save(false); }, delay === undefined ? 600 : delay);
  }
  var nativeSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    nativeSet.call(this, key, value);
    if (this === localStorage && key === UI && !applying) uiSave();
    if (this === localStorage && isBoardKey(key)) { keys[key] = true; if (!applying) schedule(600); }
  };
  var UI = 'tanzim_drafts_uinotes';
  function uiMerge(a, b) { var m = {}; (a || []).concat(b || []).forEach(function (n) { if (!n || !n.id) return; var o = m[n.id]; var rk = function (x) { return x.status === 'Deleted' ? 2 : x.status === 'Done' ? 1 : 0; }; var winner = !o || rk(n) > rk(o) ? n : o; m[n.id] = Object.assign({}, o || {}, n, winner); if (n.reply !== undefined) m[n.id].reply = n.reply; else if (o && o.reply !== undefined) m[n.id].reply = o.reply; }); return Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return x.ts - y.ts; }); }
  function uiLocal() { try { return JSON.parse(localStorage.getItem(UI) || '[]'); } catch (_) { return []; } }
  function uiPull() {
    return fetch(remoteTable + '?day=eq.uinotes&select=state', { headers: headers(''), cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('uinotes fetch ' + r.status); return r.json(); })
      .then(function (rows) { var remote = []; try { remote = JSON.parse(rows[0].state.state[UI] || '[]'); } catch (_) {} var merged = uiMerge(uiLocal(), remote); nativeSet.call(localStorage, UI, JSON.stringify(merged)); return merged; });
  }
  function uiSave() {
    uiPull().then(function (m) {
      var now = new Date().toISOString();
      return fetch(remoteTable + '?on_conflict=day', { method: 'POST', headers: headers('resolution=merge-duplicates,return=minimal'), keepalive: true,
        body: JSON.stringify({ day: 'uinotes', state: { version: 1, savedAt: now, state: { 'tanzim_drafts_uinotes': JSON.stringify(m) } }, updated_at: now }) });
    }).catch(function () {});
  }
  function uiRetry() {
    fetch(remoteTable + '?day=eq.uinotes&select=state', { headers: headers(''), cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) { if (!rows) return; var remote = []; try { remote = JSON.parse(rows[0].state.state[UI] || '[]'); } catch (_) {}
        var rm = {}; remote.forEach(function (n) { rm[n.id] = n.status || 'New'; });
        var behind = uiLocal().some(function (n) { return n && n.id && (rm[n.id] === undefined || (rm[n.id] || 'New') !== (n.status || 'New') && n.status === 'Deleted'); });
        if (behind) uiSave(); }).catch(function () {});
  }
  setInterval(uiRetry, 3600000); setTimeout(uiRetry, 3000);
  function localIsNewer(remoteTime) {
    var local = {};
    Object.keys(keys).forEach(function (key) { try { local[key] = localStorage.getItem(key); } catch (_) {} });
    var raw = local['tanzim_drafts_history-' + date];
    if (!remoteTime || !raw) return false;
    try {
      var histories = JSON.parse(raw), latest = 0;
      Object.keys(histories).forEach(function (slot) {
        var h = histories[slot];
        ['u', 'r'].forEach(function (side) { (h[side] || []).forEach(function (step) { if (step.ts > latest) latest = step.ts; }); });
      });
      return latest > Date.parse(remoteTime);
    } catch (_) { return false; }
  }
  function pull(initial, force) {
    if (destroyed || (!initial && !force && (pending || inFlight || activeEditor || document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)))) return Promise.resolve();
    return fetch(remoteTable + '?day=eq.' + encodeURIComponent(date) + '&select=state,updated_at', {
      headers: headers(''), cache: 'no-store'
    }).then(function (response) { if (!response.ok) throw new Error('Fetch failed: ' + response.status); return response.json(); })
      .then(function (rows) {
        if (!rows.length) { if (initial) status('Synced ✓', '#57C4A8'); return false; }
        var body = rows[0].state;
        if (initial || force || (body.savedAt && body.savedAt !== lastRemote && !localIsNewer(body.savedAt))) {
          storeRemote(body); window.__boardRemoteLoaded = true;
          if (!initial) window.location.reload();
          return true;
        }
        if (initial) status('Synced ✓', '#57C4A8');
        return false;
      }).catch(function () { if (initial) status('Offline – saved locally', '#EA9A62'); return false; });
  }

  // Website-only inline editor. React's exported card model reads the same edits
  // through __boardEditedText, so native Copy, feedback, and X links stay correct.
  function pencilIcon() {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', '16'); svg.setAttribute('height', '16');
    svg.setAttribute('fill', 'none'); svg.setAttribute('aria-hidden', 'true');
    ["M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506", "M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5"].forEach(function (d) {
      var path = document.createElementNS(ns, 'path'); path.setAttribute('d', d);
      path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '1.5');
      path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round'); svg.appendChild(path);
    });
    return svg;
  }
  function installEditorStyles() {
    var style = document.createElement('style'); style.id = 'hg-inline-edit-styles';
    style.textContent = '.hg-card-controls{flex-wrap:wrap}.hg-card-head{flex-wrap:wrap}' +
      '.hg-card-editor{position:static;align-self:stretch;width:100%;max-width:100%;min-width:0;margin-top:18px;flex:1 0 auto;white-space:normal;box-sizing:border-box}' +
      '.hg-card-editor textarea{display:block;width:100%;max-width:100%;min-width:0;margin:0;box-sizing:border-box;min-height:100px;resize:vertical;overflow:hidden;padding:10px 12px;line-height:1.66;font:inherit;color:inherit;background:#10151c;border:1px solid #526078;border-radius:8px;white-space:pre-wrap}' +
      '.hg-light .hg-card-editor textarea{background:#fff;color:#30333a;border-color:#b9bdc7}' +
      '.hg-card-editor-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:9px}' +
      '.hg-card-editor-hint{font-size:11px;opacity:.7}.hg-card.hg-is-editing{flex-wrap:nowrap!important;flex-direction:column!important;height:auto;z-index:6}.hg-card.hg-is-editing .hg-card-footer{flex-wrap:wrap}' +
      '.hg-card-editor-error{font-size:12px;color:#d75b5b;white-space:normal}';
    document.head.appendChild(style);
  }
  function beginEdit(card, button) {
    if (activeEditor) { activeEditor.area.focus(); return; }
    var id = card.getAttribute('data-card-id'), text = card.querySelector('.hg-card-text,.hg-nw-preview');
    if (!id || !text) return;
    var wrap = document.createElement('div'), area = document.createElement('textarea');
    wrap.className = 'hg-card-editor'; area.setAttribute('aria-label', 'Edit post text for ' + id);
    area.value = window.__boardEditedText(id, text.textContent || ''); area.rows = 3;
    var actions = document.createElement('div'), saveButton = document.createElement('button'), cancelButton = document.createElement('button');
    var hint = document.createElement('span'), error = document.createElement('div');
    actions.className = 'hg-card-editor-actions'; hint.className = 'hg-card-editor-hint'; error.className = 'hg-card-editor-error'; error.setAttribute('role', 'alert');
    saveButton.type = cancelButton.type = 'button'; saveButton.className = cancelButton.className = 'hg-button';
    saveButton.textContent = 'Save'; cancelButton.textContent = 'Cancel'; hint.textContent = 'Ctrl/⌘ + Enter saves · Esc cancels';
    actions.append(saveButton, cancelButton, hint); wrap.append(area, actions, error);
    var oldDisplay = text.style.display;
    text.style.display = 'none'; card.classList.add('hg-is-editing'); button.setAttribute('aria-expanded', 'true');
    text.parentNode.insertBefore(wrap, text.nextSibling);
    function grow() { area.style.height = 'auto'; area.style.height = Math.max(100, area.scrollHeight + 2) + 'px'; }
    function close() {
      wrap.remove(); text.style.display = oldDisplay; card.classList.remove('hg-is-editing');
      button.setAttribute('aria-expanded', 'false'); activeEditor = null;
      if (button.isConnected) button.focus();
    }
    function commitEdit() {
      var before, beforeTimes;
      try { before = localStorage.getItem(EDITS); beforeTimes = localStorage.getItem(EDIT_TIMES); }
      catch (_) { error.textContent = 'Local storage is unavailable. Your text is still here.'; return; }
      var edits = editMap(before), times = editMap(beforeTimes);
      edits[id] = area.value; times[id] = Math.max(Date.now(), (Number(times[id]) || 0) + 1);
      try {
        // Stage both atomically from the sync scheduler's perspective.
        nativeSet.call(localStorage, EDITS, JSON.stringify(edits));
        nativeSet.call(localStorage, EDIT_TIMES, JSON.stringify(times));
      } catch (_) {
        try { if (before === null) localStorage.removeItem(EDITS); else nativeSet.call(localStorage, EDITS, before);
          if (beforeTimes === null) localStorage.removeItem(EDIT_TIMES); else nativeSet.call(localStorage, EDIT_TIMES, beforeTimes); } catch (_) {}
        error.textContent = 'Could not save on this device. Your text is still here; try again.'; return;
      }
      keys[EDITS] = keys[EDIT_TIMES] = true;
      close(); editsChanged(); schedule(100);
    }
    activeEditor = { area: area, card: card, text: text, close: close };
    area.addEventListener('input', grow);
    wrap.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopPropagation(); commitEdit(); }
    });
    saveButton.addEventListener('click', commitEdit); cancelButton.addEventListener('click', close);
    grow(); area.focus(); area.setSelectionRange(area.value.length, area.value.length);
  }
  function decorateCards() {
    if (activeEditor && (!activeEditor.card.isConnected || !activeEditor.text.isConnected)) activeEditor.close();
    document.querySelectorAll('.hg-card[data-card-id]').forEach(function (card) {
      if (card.querySelector('.hg-edit-button')) return;
      var button = document.createElement('button'); button.type = 'button';
      button.className = 'hg-hide-button hg-edit-button'; button.title = 'Edit post text';
      button.setAttribute('aria-label', 'Edit post text'); button.setAttribute('aria-expanded', 'false'); button.appendChild(pencilIcon());
      button.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); beginEdit(card, button); });
      var controls = card.querySelector('.hg-card-controls'), collapse = card.querySelector('.hg-nw-button');
      if (controls) controls.insertBefore(button, controls.querySelector('.hg-nw-button'));
      else card.insertBefore(button, collapse);
    });
  }

  // Website-only row collapse: full rows of hidden cards become one slim strip.
  function reloadIcon() {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', '14'); svg.setAttribute('height', '14');
    svg.setAttribute('fill', 'none'); svg.setAttribute('aria-hidden', 'true');
    ['M16.5 7.99976H18C19.4142 7.99976 20.1213 7.99976 20.5607 7.56042C21 7.12108 21 6.41397 21 4.99976V3.49976',
     'M3 11.9998C3 7.02919 7.0293 2.99976 12 2.99976C15.571 2.99976 18.0948 4.73029 20 7.08347M21 11.9998C21 16.9703 16.9707 20.9998 12 20.9998C8.42904 20.9998 5.90524 19.2692 4 16.916',
     'M7.5 15.9998H6C4.58579 15.9998 3.87868 15.9998 3.43934 16.4391C3 16.8784 3 17.5855 3 18.9998V20.4998'].forEach(function (d) {
      var path = document.createElementNS(ns, 'path'); path.setAttribute('d', d); path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.5'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round'); svg.appendChild(path);
    });
    return svg;
  }
  (function () {
    var style = document.createElement('style'); style.id = 'hg-row-collapse-styles';
    style.textContent = '.hg-card[data-hg-row-collapsed]{display:none!important}' +
      '.hg-hidden-row{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;min-height:44px;padding:6px 8px 6px 14px;border:1px dashed color-mix(in srgb,var(--slot-accent) 44%,#465263);border-radius:11px;color:#91a0b0;font-size:12.5px;background:#10151b}' +
      '.hg-hidden-row .hg-button{min-height:30px;padding:4px 10px;display:inline-flex;align-items:center;gap:6px}' +
      '.hg-light .hg-hidden-row{background:#f3f4f6;border-color:#c8cbd2;color:#686b72}';
    document.head.appendChild(style);
  })();
  function trackCount(grid) {
    var cols = getComputedStyle(grid).gridTemplateColumns || '';
    var n = cols.trim() && cols !== 'none' ? cols.trim().split(/\s+(?![^(]*\))/).length : 0;
    if (!n || /repeat\(/.test(cols)) {
      // Fallback: estimate from width and the board's minimum card width.
      var w = grid.clientWidth || window.innerWidth, min = window.innerWidth <= 760 ? 315 : 354;
      n = Math.max(1, Math.floor((w + 15) / (min + 15)));
    }
    return Math.max(1, n);
  }
  var unhiding = false;
  function unhideAll(cards) {
    if (unhiding) return; unhiding = true;
    var ids = cards.map(function (c) { return c.getAttribute('data-card-id'); });
    function restoreButton(id) {
      var card = document.querySelector('.hg-card[data-card-id="' + id + '"]');
      return card && (card.querySelector('.hg-hidden-placeholder button') || card.querySelector('.hg-nw-button[aria-pressed="true"]'));
    }
    // Per card: up to two restores (a card can be both hidden and needs-work), letting React commit between clicks.
    (function next(i, tries) {
      if (i >= ids.length) { unhiding = false; return; }
      var btn = tries < 2 ? restoreButton(ids[i]) : null;
      if (!btn) { next(i + 1, 0); return; }
      btn.click();
      setTimeout(function () { next(i, tries + 1); }, 40);
    })(0, 0);
  }
  function collapseRows() {
    document.querySelectorAll('.hg-card-grid').forEach(function (grid) {
      var cards = Array.prototype.filter.call(grid.children, function (el) { return el.classList.contains('hg-card'); });
      if (!cards.length) return;
      // Gone states: × hidden/disliked/skipped (dashed placeholder) or needs-work collapsed.
      var stateOf = function (c) { return c.querySelector(':scope > .hg-hidden-placeholder') ? 'hidden' : c.classList.contains('hg-card--nw') ? 'needs work' : ''; };
      var hiddenOf = function (c) { return !!stateOf(c); };
      var all = cards.every(hiddenOf), n = all ? cards.length : trackCount(grid), groups = [];
      for (var i = 0; i < cards.length; i += n) { var row = cards.slice(i, i + n); if (row.every(hiddenOf)) groups.push(row); }
      var sig = n + '|' + groups.map(function (g) { return g.map(function (c) { return c.getAttribute('data-card-id') + ':' + stateOf(c); }).join(','); }).join(';');
      if (grid.getAttribute('data-hg-rows') === sig && grid.querySelectorAll(':scope > .hg-hidden-row').length === groups.length) return;
      grid.setAttribute('data-hg-rows', sig);
      grid.querySelectorAll(':scope > .hg-hidden-row').forEach(function (el) { el.remove(); });
      cards.forEach(function (c) { c.removeAttribute('data-hg-row-collapsed'); });
      groups.forEach(function (row) {
        var strip = document.createElement('div'), label = document.createElement('span'), btn = document.createElement('button');
        strip.className = 'hg-hidden-row'; strip.setAttribute('role', 'group');
        var parts = [], byState = {};
        row.forEach(function (c) { var st = stateOf(c), l = c.querySelector('.hg-card-label'); if (!byState[st]) { byState[st] = []; parts.push(st); } byState[st].push(l ? l.textContent : ''); });
        var detail = parts.map(function (st) { return byState[st].join(', ') + ' ' + st; }).join(' · ');
        label.textContent = all ? (parts.length > 1 ? 'All variants hidden or set aside · ' + detail : 'All variants ' + parts[0]) : detail;
        btn.type = 'button'; btn.className = 'hg-button'; btn.appendChild(reloadIcon()); btn.appendChild(document.createTextNode('Unhide all'));
        btn.addEventListener('click', function (e) { e.preventDefault(); unhideAll(row); });
        strip.append(label, btn);
        row.forEach(function (c) { c.setAttribute('data-hg-row-collapsed', ''); });
        grid.insertBefore(strip, row[0]);
      });
    });
  }
  var resizeTimer = null;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () {
    document.querySelectorAll('.hg-card-grid').forEach(function (g) { g.removeAttribute('data-hg-rows'); }); collapseRows(); }, 120); });
  installEditorStyles();
  var decorateQueued = false;
  new MutationObserver(function () {
    if (decorateQueued) return; decorateQueued = true;
    queueMicrotask(function () { decorateQueued = false; decorateCards(); collapseRows(); });
  }).observe(document.getElementById('root') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('storage', function (e) {
    if (e.key === EDITS || e.key === EDIT_TIMES) {
      keys[EDITS] = keys[EDIT_TIMES] = true; editsChanged();
    }
  });

  // ---------- Website-only "For later" box ----------
  // Saved cards are full snapshots kept in one global row (board_state.day = 'forlater'),
  // independent of the daily board, so they survive new days, reloads and devices.
  // A card leaves the box only when the user removes it (tombstone with removedAt).
  (function () {
    var FL = 'tanzim_drafts_forlater', FL_DAY = 'forlater', flPending = false, flBusy = false, flQueued = false, flOpen = false;
    var BOOK = 'M4 17.9808V9.70753C4 6.07416 4 4.25748 5.17157 3.12874C6.34315 2 8.22876 2 12 2C15.7712 2 17.6569 2 18.8284 3.12874C20 4.25748 20 6.07416 20 9.70753V17.9808C20 20.2867 20 21.4396 19.2272 21.8523C17.7305 22.6514 14.9232 19.9852 13.59 19.1824C12.8168 18.7168 12.4302 18.484 12 18.484C11.5698 18.484 11.1832 18.7168 10.41 19.1824C9.0768 19.9852 6.26947 22.6514 4.77285 21.8523C4 21.4396 4 20.2867 4 17.9808Z';
    function svgIcon(paths, size, filled) {
      var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', String(size || 16)); svg.setAttribute('height', String(size || 16));
      svg.setAttribute('fill', 'none'); svg.setAttribute('aria-hidden', 'true');
      paths.forEach(function (d) { var p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', '1.5'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
        if (filled) p.setAttribute('fill', 'currentColor'); svg.appendChild(p); });
      return svg;
    }
    function parse(raw) {
      var v; try { v = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (_) { v = null; }
      var items = v && v.items && typeof v.items === 'object' ? v.items : {}, out = {};
      Object.keys(items).forEach(function (k) { var it = items[k]; if (it && it.uid === k && typeof it.text === 'string') out[k] = it; });
      return out;
    }
    function isActive(it) { return !!it && (Number(it.savedAt) || 0) > (Number(it.removedAt) || 0); }
    // Commutative merge: newest save wins the snapshot, newest value wins per
    // field (edit / posted / openedX), and a removal tombstone still always wins.
    function ts(it, k) { return Number(it && it[k]) || 0; }
    function newer(x, y, k) { return ts(x, k) >= ts(y, k) ? x : y; }
    function merge(a, b) {
      var out = {};
      Object.keys(a).concat(Object.keys(b)).forEach(function (k) {
        var x = a[k], y = b[k];
        if (!x || !y) { out[k] = x || y; return; }
        var m = Object.assign({}, newer(x, y, 'savedAt'));
        var r = Math.max(ts(x, 'removedAt'), ts(y, 'removedAt'));
        if (r) m.removedAt = r; else delete m.removedAt;
        var ed = newer(x, y, 'editedAt');
        if (ts(ed, 'editedAt')) { m.editedText = ed.editedText; m.editedAt = ed.editedAt; }
        else { delete m.editedText; delete m.editedAt; }
        var pd = newer(x, y, 'postedAt');
        if (ts(pd, 'postedAt')) { m.posted = !!pd.posted; m.postedAt = pd.postedAt; }
        else { delete m.posted; delete m.postedAt; }
        var ox = newer(x, y, 'openedXAt');
        if (ts(ox, 'openedXAt')) { m.openedX = !!ox.openedX; m.openedXAt = ox.openedXAt; }
        else { delete m.openedX; delete m.openedXAt; }
        out[k] = m;
      });
      return out;
    }
    function currentText(it) { return (it && ts(it, 'editedAt') && typeof it.editedText === 'string') ? it.editedText : (it && it.text) || ''; }
    function canon(m) { return JSON.stringify(Object.keys(m).sort().map(function (k) { var it = m[k]; return [k, it.savedAt, it.removedAt || 0, it.text, it.editedAt || 0, it.editedText || '', !!it.posted, it.postedAt || 0, !!it.openedX, it.openedXAt || 0]; })); }
    function readLocal() { try { return parse(localStorage.getItem(FL)); } catch (_) { return {}; } }
    function writeLocal(items) { try { nativeSet.call(localStorage, FL, JSON.stringify({ version: 1, items: items })); } catch (_) {} }
    function flPull() {
      return fetch(remoteTable + '?day=eq.' + FL_DAY + '&select=state', { headers: headers(''), cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('forlater fetch ' + r.status); return r.json(); })
        .then(function (rows) {
          var remote = {}; try { remote = parse(rows[0].state.state[FL]); } catch (_) {}
          var local = readLocal(), merged = merge(local, remote);
          var lraw = JSON.stringify(local), mraw = JSON.stringify(merged);
          writeLocal(merged); if (lraw !== mraw) render();
          return { merged: merged, remoteBehind: canon(remote) !== canon(merged) };
        });
    }
    function flSave() {
      if (flBusy) { flQueued = true; return; }
      flBusy = true; flPending = true;
      flPull().then(function (res) {
        var now = new Date().toISOString();
        return fetch(remoteTable + '?on_conflict=day', { method: 'POST', headers: headers('resolution=merge-duplicates,return=minimal'), keepalive: true,
          body: JSON.stringify({ day: FL_DAY, state: { version: 1, savedAt: now, state: { 'tanzim_drafts_forlater': JSON.stringify({ version: 1, items: res.merged }) } }, updated_at: now }) });
      }).then(function (r) { if (!r.ok) throw new Error('forlater save ' + r.status); flPending = false; })
        .catch(function () { flPending = true; })
        .then(function () { flBusy = false; if (flQueued) { flQueued = false; flSave(); } });
    }
    function flSync() { if (flPending) flSave(); else flPull().then(function (res) { if (res.remoteBehind) flSave(); }).catch(function () {}); }
    window.addEventListener('online', flSync); window.addEventListener('focus', flSync);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') flSync(); else if (flPending) flSave(); });
    setInterval(flSync, 20000);
    window.addEventListener('storage', function (e) { if (e.key === FL) render(); });

    function rowFor(slot) { try { if (typeof ROWS !== 'undefined') return ROWS.filter(function (r) { return String(r.Slot) === String(slot); })[0] || null; } catch (_) {} return null; }
    function snapshot(card) {
      var id = card.getAttribute('data-card-id') || '', m = /^(\d+)-(D|V(\d+))$/.exec(id); if (!m) return null;
      var row = rowFor(m[1]), slotEl = card.closest('.hg-slot');
      var orig = row ? (m[2] === 'D' ? row.Draft : row['Variant ' + m[3]]) : null;
      if (typeof orig !== 'string') { var t = card.querySelector('.hg-card-text,.hg-nw-preview'); orig = t ? (t.getAttribute('title') || t.textContent || '') : ''; }
      var text = window.__boardEditedText ? window.__boardEditedText(id, orig) : orig;
      var heading = slotEl && slotEl.querySelector('.hg-slot-heading');
      return { uid: date + ':' + id, cardId: id, boardDate: date, slot: m[1], label: m[2] === 'D' ? 'Draft' : m[2],
        post: row && row.Post ? String(row.Post) : (heading ? heading.textContent.replace(/^Slot \d+ · /, '') : ''),
        type: row && row.Type ? String(row.Type) : '', text: String(text || ''), savedAt: Date.now() };
    }
    function setSaved(card, on) {
      var items = readLocal(), uid = date + ':' + card.getAttribute('data-card-id');
      if (on) { var s = snapshot(card); if (!s) return; var prev = items[uid]; if (prev && prev.removedAt) s.removedAt = prev.removedAt; s.savedAt = Math.max(Date.now(), (Number(prev && prev.removedAt) || 0) + 1); items[uid] = s; }
      else if (items[uid]) { items[uid] = Object.assign({}, items[uid], { removedAt: Math.max(Date.now(), (Number(items[uid].savedAt) || 0) + 1) }); }
      writeLocal(items); render(); flSave();
    }
    function removeUid(uid) {
      var items = readLocal(); if (!items[uid]) return;
      items[uid] = Object.assign({}, items[uid], { removedAt: Math.max(Date.now(), (Number(items[uid].savedAt) || 0) + 1) });
      writeLocal(items); render(); flSave();
    }
    function patchUid(uid, fn) {
      var items = readLocal(); if (!items[uid] || !isActive(items[uid])) return null;
      items[uid] = fn(Object.assign({}, items[uid]));
      writeLocal(items); render(); flSave(); return items[uid];
    }
    var STAR = 'M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z';
    var LINK_X = ['M11.0991 3.00012C7.45013 3.00669 5.53932 3.09629 4.31817 4.31764C3.00034 5.63568 3.00034 7.75704 3.00034 11.9997C3.00034 16.2424 3.00034 18.3638 4.31817 19.6818C5.63599 20.9999 7.75701 20.9999 11.9991 20.9999C16.241 20.9999 18.3621 20.9999 19.6799 19.6818C20.901 18.4605 20.9906 16.5493 20.9972 12.8998', 'M20.556 3.49612L11.0487 13.0586M20.556 3.49612C20.062 3.00151 16.7343 3.04761 16.0308 3.05762M20.556 3.49612C21.05 3.99074 21.0039 7.32273 20.9939 8.02714'];
    var PENCIL = ['M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506', 'M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5'];
    var flEditingUid = null;
    function beginFlEdit(art, it, button) {
      if (flEditingUid) {
        var open = box && box.querySelector('.hg-forlater-item[data-forlater-uid="' + CSS.escape(flEditingUid) + '"] textarea');
        if (open) { open.focus(); return; }
      }
      flEditingUid = it.uid;
      var text = art.querySelector('.hg-forlater-text'); if (!text) { flEditingUid = null; return; }
      var wrap = document.createElement('div'), area = document.createElement('textarea');
      wrap.className = 'hg-card-editor'; area.setAttribute('aria-label', 'Edit saved post text');
      area.value = currentText(it); area.rows = 3;
      var actions = document.createElement('div'), saveButton = document.createElement('button'), cancelButton = document.createElement('button');
      var hint = document.createElement('span');
      actions.className = 'hg-card-editor-actions'; hint.className = 'hg-card-editor-hint';
      saveButton.type = cancelButton.type = 'button'; saveButton.className = cancelButton.className = 'hg-button';
      saveButton.textContent = 'Save'; cancelButton.textContent = 'Cancel'; hint.textContent = 'Ctrl/⌘ + Enter saves · Esc cancels';
      actions.append(saveButton, cancelButton, hint); wrap.append(area, actions);
      var oldDisplay = text.style.display;
      text.style.display = 'none'; art.classList.add('hg-is-editing'); button.setAttribute('aria-expanded', 'true');
      text.parentNode.insertBefore(wrap, text.nextSibling);
      function grow() { area.style.height = 'auto'; area.style.height = Math.max(80, area.scrollHeight + 2) + 'px'; }
      function close() {
        wrap.remove(); text.style.display = oldDisplay; art.classList.remove('hg-is-editing');
        button.setAttribute('aria-expanded', 'false'); flEditingUid = null;
        if (button.isConnected) button.focus();
      }
      function commit() {
        flEditingUid = null;
        patchUid(it.uid, function (cur) {
          cur.editedText = area.value;
          cur.editedAt = Math.max(Date.now(), ts(cur, 'editedAt') + 1);
          return cur;
        });
      }
      area.addEventListener('input', grow);
      wrap.addEventListener('keydown', function (e) {
        if (e.isComposing) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopPropagation(); commit(); }
      });
      saveButton.addEventListener('click', commit); cancelButton.addEventListener('click', close);
      grow(); area.focus(); area.setSelectionRange(area.value.length, area.value.length);
    }
    var TZ = 'Asia/Dhaka';
    function fmtSaved(ms) { try { return new Date(ms).toLocaleString('en-US', { timeZone: TZ, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (_) { return new Date(ms).toISOString().slice(0, 16).replace('T', ' '); } }
    function fmtBoard(d) { try { return new Date(d + 'T12:00:00+06:00').toLocaleDateString('en-US', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric' }); } catch (_) { return d; } }
    function copyText(text, btn) {
      var done = function () { var o = btn.getAttribute('data-label'); btn.lastChild.textContent = 'Copied ✓'; setTimeout(function () { btn.lastChild.textContent = o; }, 1500); };
      var fallback = function () { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) {} ta.remove(); done(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    }
    (function () {
      var st = document.createElement('style'); st.id = 'hg-forlater-styles';
      st.textContent =
        '.hg-forlater{margin:16px 0 4px;border:1px solid #292f3a;border-radius:12px;background:#11151c}' +
        '.hg-forlater-toggle{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;min-height:42px;padding:8px 12px;background:transparent;border:0;border-radius:12px;color:#cbd1dc;font:600 13px/1.4 inherit;font-family:inherit;cursor:pointer;text-align:left}' +
        '.hg-forlater-toggle:hover{background:#ffffff06;color:#fff}.hg-forlater-toggle:focus-visible{outline:2px solid #22d3ee;outline-offset:2px}' +
        '.hg-forlater-chev{transition:transform .16s;flex:0 0 auto}.hg-forlater[data-open="true"] .hg-forlater-chev{transform:rotate(90deg)}' +
        '.hg-forlater-count{color:#8e98aa;font-weight:500}' +
        '.hg-forlater-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:10px;padding:4px 12px 12px}' +
        '.hg-forlater-list[hidden]{display:none}' +
        '.hg-forlater-empty{color:#8e98aa;font-size:12.5px;padding:4px 2px 6px}' +
        '.hg-forlater-item{position:relative;display:flex;flex-direction:column;gap:8px;min-width:0;padding:12px 12px 10px;border:1px solid #303845;border-radius:11px;background:#151a22}' +
        '.hg-forlater-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding-right:34px;font-size:11.5px;color:#8e98aa}' +
        '.hg-forlater-tag{padding:1px 7px;border-radius:6px;border:1px solid #3a4452;color:#dce2eb;font-weight:650;font-size:11px}' +
        '.hg-forlater-topic{font-size:12px;color:#aeb7c5;overflow-wrap:anywhere}' +
        '.hg-forlater-text{font-size:13.5px;line-height:1.6;color:#dce2eb;white-space:pre-wrap;overflow-wrap:anywhere}' +
        '.hg-forlater-dates{font-size:11px;color:#8e98aa}' +
        '.hg-forlater-posted{color:#89e7f1}' +
        '.hg-forlater-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
        '.hg-forlater-actions .hg-button,.hg-forlater-actions .hg-post-link{min-height:30px;padding:4px 10px;display:inline-flex;align-items:center;gap:6px;flex:0 0 auto}' +
        '.hg-forlater-actions .hg-edit-button,.hg-forlater-actions .hg-gem-button{width:32px;height:32px;min-height:32px;padding:0}' +
        '.hg-forlater-item{--slot-accent:#22d3ee}' +
        '.hg-forlater-item.hg-is-editing .hg-forlater-text{display:none}' +
        '.hg-forlater-remove{position:absolute;top:8px;right:8px;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;padding:0;border-radius:7px;background:transparent;border:1px solid #343e4c;color:#abb6c6;font-size:17px;line-height:1;cursor:pointer}' +
        '.hg-forlater-remove:hover{background:#3a1d22;border-color:#e5737f;color:#ffb3bb}' +
        '.hg-later-button[aria-pressed="true"]{background:#13313b!important;border-color:#22d3ee!important;color:#89e7f1!important}' +
        '.hg-card[data-hg-later]:not(.hg-card--nw){min-height:0!important;opacity:.6}' +
        '.hg-card[data-hg-later]:not(.hg-card--nw) .hg-card-text,.hg-card[data-hg-later]:not(.hg-card--nw) .hg-card-footer,.hg-card[data-hg-later] .hg-card-editor{display:none!important}' +
        '.hg-card[data-hg-later].hg-card--nw{opacity:.6}' +
        '.hg-card[data-hg-later]:hover{opacity:1}' +
        '.hg-later-chip{display:none;margin-top:10px;align-self:flex-start;font-size:11.5px;color:#89e7f1;background:transparent;border:1px dashed #22d3ee80;border-radius:7px;padding:3px 9px;cursor:pointer;font-family:inherit}' +
        '.hg-card[data-hg-later]:not(.hg-card--nw) .hg-later-chip{display:inline-block}' +
        '.hg-light .hg-forlater{background:#fff;border-color:#dfe3e9;box-shadow:0 1px 3px #0f172a0a}' +
        '.hg-light .hg-forlater-toggle{color:#2c3440}.hg-light .hg-forlater-toggle:hover{background:#f5f6f8;color:#0f141b}' +
        '.hg-light .hg-forlater-count,.hg-light .hg-forlater-empty,.hg-light .hg-forlater-meta,.hg-light .hg-forlater-dates{color:#5d6878}' +
        '.hg-light .hg-forlater-posted{color:#0e7490}' +
        '.hg-light .hg-forlater-item{background:#fafbfc;border-color:#e1e5eb}' +
        '.hg-light .hg-forlater-tag{border-color:#d3d9e1;color:#2c3440}.hg-light .hg-forlater-topic{color:#5d6878}.hg-light .hg-forlater-text{color:#30333a}' +
        '.hg-light .hg-forlater-remove{border-color:#d3d9e1;color:#51545c;background:#fff}.hg-light .hg-forlater-remove:hover{background:#fde8ea;border-color:#e5737f;color:#b42332}' +
        '.hg-light .hg-later-button[aria-pressed="true"]{background:#e6f9fc!important;border-color:#0891b2!important;color:#0e7490!important}' +
        '.hg-light .hg-later-chip{color:#0e7490;border-color:#0891b280}' +
        '@media(max-width:430px){.hg-forlater-list{padding:4px 8px 10px}.hg-forlater-item{padding:11px 10px 9px}}';
      document.head.appendChild(st);
    })();
    var box = null;
    function ensureBox() {
      var anchor = document.querySelector('.hg-toolbar-secondary'); if (!anchor) return null;
      if (box && box.isConnected && box.previousElementSibling === anchor) return box;
      if (!box) {
        box = document.createElement('section'); box.className = 'hg-forlater'; box.setAttribute('aria-label', 'For later');
        var t = document.createElement('button'); t.type = 'button'; t.className = 'hg-forlater-toggle'; t.setAttribute('aria-expanded', 'false');
        t.title = 'Saved cards stay here until you remove them';
        var chev = svgIcon(['M9 6L15 12L9 18'], 14); chev.setAttribute('class', 'hg-forlater-chev');
        var lbl = document.createElement('span'); lbl.textContent = 'For later';
        var cnt = document.createElement('span'); cnt.className = 'hg-forlater-count';
        t.append(chev, svgIcon([BOOK], 16), lbl, cnt);
        var list = document.createElement('div'); list.className = 'hg-forlater-list'; list.hidden = true;
        t.addEventListener('click', function () { setOpen(!flOpen); });
        box.append(t, list); box.setAttribute('data-open', 'false');
      }
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
      return box;
    }
    function setOpen(v) {
      flOpen = !!v; if (!box) return;
      box.setAttribute('data-open', String(flOpen)); box.querySelector('.hg-forlater-toggle').setAttribute('aria-expanded', String(flOpen));
      box.querySelector('.hg-forlater-list').hidden = !flOpen;
    }
    var lastSig = '';
    function render() {
      var items = readLocal(), active = Object.keys(items).map(function (k) { return items[k]; }).filter(isActive)
        .sort(function (a, b) { return b.savedAt - a.savedAt; });
      var b = ensureBox();
      if (b) {
        var sig = active.map(function (it) { return [it.uid, it.savedAt, it.editedAt || 0, it.editedText || '', it.posted ? 1 : 0, it.postedAt || 0].join('@'); }).join('|');
        var cEl = b.querySelector('.hg-forlater-count'), cTxt = '(' + active.length + ')'; if (cEl.textContent !== cTxt) cEl.textContent = cTxt;
        if (flEditingUid) { /* keep the open editor mounted */ }
        else if (sig !== lastSig || !b.querySelector('.hg-forlater-list').childNodes.length) {
          lastSig = sig;
          var list = b.querySelector('.hg-forlater-list'); list.textContent = '';
          if (!active.length) { var e = document.createElement('div'); e.className = 'hg-forlater-empty'; e.textContent = 'Nothing saved yet. Tap the bookmark on any card to keep it here.'; list.appendChild(e); }
          active.forEach(function (it) {
            var art = document.createElement('article'); art.className = 'hg-forlater-item'; art.setAttribute('data-forlater-uid', it.uid);
            var meta = document.createElement('div'); meta.className = 'hg-forlater-meta';
            var tag = document.createElement('span'); tag.className = 'hg-forlater-tag'; tag.textContent = 'Slot ' + it.slot + ' · ' + it.label;
            meta.appendChild(tag);
            if (it.type) { var ty = document.createElement('span'); ty.textContent = it.type; meta.appendChild(ty); }
            var topic = document.createElement('div'); topic.className = 'hg-forlater-topic'; topic.textContent = it.post || '';
            var bodyText = currentText(it);
            var tx = document.createElement('div'); tx.className = 'hg-forlater-text'; tx.textContent = bodyText;
            var dt = document.createElement('div'); dt.className = 'hg-forlater-dates';
            var dateLine = 'From ' + fmtBoard(it.boardDate) + ' board · Saved ' + fmtSaved(it.savedAt);
            if (ts(it, 'editedAt')) dateLine += ' · Edited ' + fmtSaved(it.editedAt);
            dt.textContent = dateLine;
            if (it.posted) {
              var postedNote = document.createElement('span'); postedNote.className = 'hg-forlater-posted';
              postedNote.textContent = ' · Posted ' + fmtSaved(it.postedAt || it.savedAt);
              dt.appendChild(postedNote);
            }
            var acts = document.createElement('div'); acts.className = 'hg-forlater-actions';
            var ed = document.createElement('button'); ed.type = 'button'; ed.className = 'hg-hide-button hg-edit-button';
            ed.title = 'Edit post text'; ed.setAttribute('aria-label', 'Edit post text'); ed.setAttribute('aria-expanded', 'false');
            ed.appendChild(svgIcon(PENCIL, 16));
            ed.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); beginFlEdit(art, it, ed); });
            var postedOn = !!it.posted;
            var gem = document.createElement('button'); gem.type = 'button'; gem.className = 'hg-gem-button';
            gem.title = postedOn ? 'Posted (click to unmark)' : 'I posted this';
            gem.setAttribute('aria-pressed', String(postedOn)); gem.setAttribute('aria-label', 'Mark as posted');
            gem.style.boxShadow = postedOn ? '0 0 10px #22D3EE,0 0 22px #22d3ee99' : 'none';
            gem.style.animation = postedOn ? 'gemPulse 2s ease-in-out infinite' : 'none';
            gem.style.opacity = postedOn ? '1' : '.6'; if (postedOn) gem.style.color = '#22D3EE';
            gem.appendChild(svgIcon([STAR], 16, postedOn));
            gem.addEventListener('click', function (e) {
              e.preventDefault(); e.stopPropagation();
              patchUid(it.uid, function (cur) {
                var on = !cur.posted;
                cur.posted = on; cur.postedAt = Math.max(Date.now(), ts(cur, 'postedAt') + 1);
                if (!on) { /* keep postedAt so an un-mark can win a merge */ }
                return cur;
              });
            });
            var x = document.createElement('a'); x.className = 'hg-post-link';
            x.href = 'https://x.com/intent/post?text=' + encodeURIComponent(bodyText);
            x.target = '_blank'; x.rel = 'noopener noreferrer'; x.title = 'Post on X';
            x.append(svgIcon(LINK_X, 14), document.createTextNode('Post on X'));
            function markOpened() {
              patchUid(it.uid, function (cur) {
                cur.openedX = true; cur.openedXAt = Math.max(Date.now(), ts(cur, 'openedXAt') + 1);
                return cur;
              });
            }
            x.addEventListener('click', markOpened); x.addEventListener('auxclick', markOpened);
            var cp = document.createElement('button'); cp.type = 'button'; cp.className = 'hg-button'; cp.setAttribute('data-label', 'Copy'); cp.title = 'Copy post text';
            cp.append(svgIcon(['M9 15C9 12.1716 9 10.7574 9.87868 9.87868C10.7574 9 12.1716 9 15 9H16C18.8284 9 20.2426 9 21.1213 9.87868C22 10.7574 22 12.1716 22 15V16C22 18.8284 22 20.2426 21.1213 21.1213C20.2426 22 18.8284 22 16 22H15C12.1716 22 10.7574 22 9.87868 21.1213C9 20.2426 9 18.8284 9 16V15Z', 'M16.9999 9C16.9975 6.04291 16.9528 4.51121 16.092 3.46243C15.9258 3.25989 15.7401 3.07418 15.5376 2.90796C14.4312 2 12.7875 2 9.5 2C6.21252 2 4.56878 2 3.46243 2.90796C3.25989 3.07417 3.07418 3.25989 2.90796 3.46243C2 4.56878 2 6.21252 2 9.5C2 12.7875 2 14.4312 2.90796 15.5376C3.07417 15.7401 3.25989 15.9258 3.46243 16.092C4.51121 16.9528 6.04291 16.9975 9 16.9999'], 14), document.createTextNode('Copy'));
            cp.addEventListener('click', function () { copyText(currentText(it), cp); });
            var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'hg-forlater-remove'; rm.textContent = '×';
            rm.title = 'Remove from For later'; rm.setAttribute('aria-label', 'Remove ' + it.label + ' from For later');
            rm.addEventListener('click', function () { removeUid(it.uid); });
            acts.append(ed, gem, x, cp);
            art.append(rm, meta, topic, tx, dt, acts); list.appendChild(art);
          });
        }
      }
      markCards(items);
    }
    function markCards(items) {
      items = items || readLocal();
      document.querySelectorAll('.hg-card[data-card-id]').forEach(function (card) {
        var id = card.getAttribute('data-card-id'), on = isActive(items[date + ':' + id]);
        var btn = card.querySelector('.hg-later-button');
        if (!btn) {
          btn = document.createElement('button'); btn.type = 'button'; btn.className = 'hg-hide-button hg-later-button';
          btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); setSaved(card, btn.getAttribute('aria-pressed') !== 'true'); });
          var controls = card.querySelector('.hg-card-controls');
          if (controls) controls.insertBefore(btn, controls.firstChild);
          else card.insertBefore(btn, card.querySelector('.hg-nw-button'));
        }
        if (btn.getAttribute('aria-pressed') !== String(on) || !btn.firstChild) {
          btn.setAttribute('aria-pressed', String(on)); btn.textContent = ''; btn.appendChild(svgIcon([BOOK], 16, on));
          btn.title = on ? 'In For later · tap to remove' : 'Save for later'; btn.setAttribute('aria-label', btn.title);
        }
        var head = card.querySelector(':scope > .hg-card-head'), chip = card.querySelector(':scope > .hg-later-chip');
        if (head && !chip) {
          chip = document.createElement('button'); chip.type = 'button'; chip.className = 'hg-later-chip'; chip.textContent = 'Saved in For later ↑';
          chip.title = 'Open the For later box';
          chip.addEventListener('click', function () { setOpen(true); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
          head.parentNode.insertBefore(chip, head.nextSibling);
        }
        if (on !== card.hasAttribute('data-hg-later')) { if (on) card.setAttribute('data-hg-later', ''); else card.removeAttribute('data-hg-later'); }
      });
    }
    var flQueuedTick = false;
    new MutationObserver(function () {
      if (flQueuedTick) return; flQueuedTick = true;
      queueMicrotask(function () { flQueuedTick = false; render(); });
    }).observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
    window.__hgForLater = { items: function () { return readLocal(); }, open: setOpen, sync: flSync, merge: merge, currentText: currentText, isActive: isActive };
    window.__flStart = flPull().then(function (res) { if (res.remoteBehind) flSave(); }).catch(function () { flPending = Object.keys(readLocal()).length > 0; });
  })();

  window.__boardStart = Promise.all([pull(true), uiPull().catch(function () {})]);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && pending) save(true);
    else if (document.visibilityState === 'visible') { if (pending) save(false); else pull(false); }
  });
  window.addEventListener('pagehide', function () { if (pending) save(true); });
  window.addEventListener('focus', function () { pull(false); });
  window.addEventListener('online', function () { if (pending) save(false); else pull(false); });
  setInterval(function () { pull(false); uiPull().catch(function () {}); }, 20000);
  document.body.appendChild(indicator); status('Syncing…');
}());
// Website-only brightness control (dark ↔ light), stored per device only.
// Hold the existing Dark/Light toggle (~450 ms) to open a slider popover; a normal tap still toggles.
(function () {
  'use strict';
  var KEY = 'tanzim_drafts_brightness', THEME = 'tanzim_drafts_theme', T = 0.43, W = 0.4, HOLD = 450;
  var b = 1, canvasTheme = 'light', anim = false, animTimer = null, mixSheet = null, entries = [], built = false, programmatic = false;
  var nset = Storage.prototype.setItem;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  try { canvasTheme = localStorage.getItem(THEME) === 'dark' ? 'dark' : 'light'; } catch (_) {}
  try { var sv = localStorage.getItem(KEY); b = sv === null || sv === '' || isNaN(+sv) ? (canvasTheme === 'dark' ? 0 : 1) : clamp(+sv / 100); } catch (_) {}
  // Keep the canvas's own theme consistent with the stored brightness before React mounts.
  var want = b === 0 ? 'dark' : 'light'; // canvas stays light except fully dark
  if (want !== canvasTheme) { try { nset.call(localStorage, THEME, want); canvasTheme = want; } catch (_) {} }
  var root = document.documentElement;
  ['--hgb', '--hgk', '--hgf'].forEach(function (n) { try { CSS.registerProperty({ name: n, syntax: '<number>', inherits: true, initialValue: '1' }); } catch (_) {} });
  try { CSS.registerProperty({ name: '--hgx', syntax: '<color>', inherits: true, initialValue: 'black' }); } catch (_) {}
  function fgSide() { return b >= T ? 1 : 0; }
  function setVars() {
    var k = b >= T ? (1 - b) / (1 - T) : b / T; // 1 at the flip point, 0 exactly at both ends
    root.style.setProperty('--hgb', String(b)); root.style.setProperty('--hgk', k.toFixed(4));
    root.style.setProperty('--hgf', String(fgSide())); root.style.setProperty('--hgx', fgSide() ? '#000' : '#fff');
  }
  setVars();
  var base = document.createElement('style'); base.id = 'hg-brightness-base';
  base.textContent =
    'html{--hgb:1;--hgk:0;--hgf:1;--hgx:#000}' +
    'html.hg-bright-anim{transition:--hgb .2s ease,--hgk .2s ease,--hgf .2s ease,--hgx .2s ease}' +
    'html.hg-bright-anim.hg-bright-drag{transition:--hgf .2s ease,--hgx .2s ease}' +
    'html.hg-bright-drag .hg-app *{transition-property:transform,opacity!important}' +
    'html.hg-bright-measure *,html.hg-bright-measure *::before,html.hg-bright-measure *::after{transition:none!important}' +
    'html.hg-bright-on body{background:color-mix(in srgb,#f7f7f8 calc(var(--hgb)*100%),#0b0e13)!important}' +
    '@media(prefers-reduced-motion:reduce){html.hg-bright-anim,html.hg-bright-anim.hg-bright-drag{transition:none}}' +
    // Inline-coloured accent text (counters, handles): push toward black/white near the middle so it stays readable.
    '.hg-app.hg-mix [style^="color:"],.hg-app.hg-mix [style*=" color:"],.hg-app.hg-mix [style*=";color:"]{filter:brightness(calc((1 + var(--hgk) * (0.8 - 1.45 * var(--hgf)))))}' +
    '.hg-theme-hold{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}' +
    '.hg-bright-pop{position:fixed;z-index:1000;max-width:calc(100vw - 16px);touch-action:none;overscroll-behavior:contain;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;min-width:220px;box-sizing:border-box;' +
      'background:color-mix(in srgb,#fff calc(var(--hgb)*100%),#151a22);border:1px solid color-mix(in srgb,#dfe3e9 calc(var(--hgb)*100%),#333b48);' +
      'color:color-mix(in srgb,#2c3440 calc(var(--hgf)*100%),#dce2eb);box-shadow:0 12px 32px #0f172a2e;font:500 12px/1.3 Inter,ui-sans-serif,system-ui,sans-serif}' +
    '.hg-bright-pop svg{flex:0 0 auto}.hg-bright-pop input{flex:1 1 auto;min-width:120px;margin:0;accent-color:#22d3ee;height:22px;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none}' +
    '.hg-bright-pop output{min-width:34px;text-align:right;font-variant-numeric:tabular-nums;opacity:.75}' +
    '@media(max-width:430px){.hg-bright-pop{min-width:0;width:calc(100vw - 24px)}}';
  document.head.appendChild(base);
  root.classList.add('hg-bright-on');

  // ---------- colour helpers ----------
  function gcs(el, pseudo) { try { return pseudo ? getComputedStyle(el, pseudo) : getComputedStyle(el); } catch (_) { return getComputedStyle(el); } }
  var probe = null;
  function rgba(str) {
    if (!str) return null;
    var m = /rgba?\(([^)]+)\)/.exec(str);
    if (m) { var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    m = /color\(srgb ([^)]+)\)/.exec(str);
    if (m) { var q = m[1].split(/[ \/]+/).filter(Boolean).map(parseFloat); return [q[0] * 255, q[1] * 255, q[2] * 255, q.length > 3 ? q[3] : 1]; }
    return null;
  }
  function lum(c) { var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
  function firstColor(s) { var t = colorTokens(s); return t.length ? t[0].text : null; }
  // Find colour tokens (hex, rgb/hsl/color/color-mix/var functions, transparent/currentcolor/named-simple).
  function colorTokens(s) {
    var out = [], re = /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|color|color-mix|oklch|oklab|lab|lch|var)\(|\b(transparent|white|black|currentcolor)\b/gi, m;
    while ((m = re.exec(s))) {
      var start = m.index, end = re.lastIndex;
      if (m[1]) { var depth = 1; while (end < s.length && depth) { if (s[end] === '(') depth++; else if (s[end] === ')') depth--; end++; } re.lastIndex = end; }
      // skip var() that is part of a gradient position etc.? keep: vars here are colours in this stylesheet
      out.push({ start: start, end: end, text: s.slice(start, end) });
    }
    return out;
  }
  function scaleColors(s, w) {
    var t = colorTokens(s), out = '', last = 0;
    t.forEach(function (k) { out += s.slice(last, k.start) + 'color-mix(in srgb,' + k.text + ' calc(' + w + ' * 100%),transparent)'; last = k.end; });
    return out + s.slice(last);
  }
  function isNone(v) { return !v || /^\s*none\s*$/i.test(v); }
  function effBg(el, pseudo) {
    var n = el, first = true;
    while (n && n.nodeType === 1) {
      var cs = gcs(n, first ? pseudo : null); first = false;
      if (cs.backgroundImage && /gradient/.test(cs.backgroundImage)) { var c = rgba(firstColor(cs.backgroundImage) || ''); if (c && c[3] > 0.3) return c; }
      var bc = rgba(cs.backgroundColor); if (bc && bc[3] > 0.3) return bc;
      n = n.parentElement;
    }
    return null;
  }

  // ---------- rule model ----------
  var FG = { 'color': 1, 'fill': 1, 'stroke': 1, 'caret-color': 1, 'text-decoration-color': 1, '-webkit-text-fill-color': 1, '--ink': 1, '--muted': 1 };
  var BGC = /^(background-color|border-(top|right|bottom|left)-color|outline-color|--line|--surface)$/;
  function splitSel(t) {
    var out = [], depth = 0, q = null, cur = '';
    for (var i = 0; i < t.length; i++) {
      var ch = t[i];
      if (q) { if (ch === q) q = null; }
      else if (ch === '"' || ch === "'") q = ch;
      else if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
      else if (ch === ',' && !depth) { out.push(cur); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur); return out;
  }
  function stripLight(sel) { return sel.replace(/body:has\(\.hg-light\)\s*/g, '').replace(/\.hg-app\.hg-light/g, '.hg-app').replace(/\.hg-light\s+/g, '').replace(/\.hg-light/g, '').trim(); }
  function queryPart(sel) {
    var pseudo = null, m = /::?(before|after|placeholder|selection)\b/.exec(sel);
    if (m) { pseudo = '::' + m[1]; sel = sel.replace(m[0], ''); }
    sel = sel.replace(/:(hover|focus-visible|focus-within|focus|active)\b/g, '');
    return { sel: sel.trim() || '*', pseudo: pseudo };
  }
  function staticBaseMap() {
    var map = {};
    eachRule(function (rule) {
      if (/\.hg-light/.test(rule.selectorText)) return;
      splitSel(rule.selectorText).forEach(function (part) {
        var key = part.replace(/\s+/g, ' ').trim(), o = map[key] || (map[key] = {});
        for (var i = 0; i < rule.style.length; i++) { var p = rule.style[i]; o[p] = rule.style.getPropertyValue(p); }
      });
    });
    return map;
  }
  function eachRule(fn) {
    Array.prototype.forEach.call(document.styleSheets, function (sh) {
      if (mixSheet && sh.ownerNode === mixSheet) return;
      if (sh.ownerNode && (sh.ownerNode.id === 'hg-brightness-base')) return;
      var rules; try { rules = sh.cssRules; } catch (_) { return; }
      (function walk(list, media) {
        Array.prototype.forEach.call(list, function (r) {
          if (r.type === 1) fn(r, media);
          else if (r.type === 4) walk(r.cssRules, r.conditionText || r.media.mediaText);
        });
      })(rules, null);
    });
  }
  // Longhands of a shorthand that uses var() read back as '', so recover them from the shorthand text.
  function fromShorthand(st, p) {
    var m = /^border-(top|right|bottom|left)-color$/.exec(p), v;
    if (m) {
      v = st.getPropertyValue('border-color').trim();
      if (v && colorTokens(v).length === 1) return colorTokens(v)[0].text;
      v = st.getPropertyValue('border-' + m[1]).trim() || st.getPropertyValue('border').trim();
      var t = colorTokens(v); return t.length ? t[t.length - 1].text : '';
    }
    if (p === 'background-color' || p === 'background-image') {
      v = st.getPropertyValue('background').trim(); if (!v) return '';
      var grad = /gradient\(/.test(v);
      if (p === 'background-image') return grad ? v : 'none';
      if (grad) return 'transparent';
      var c = colorTokens(v); return c.length ? c[c.length - 1].text : '';
    }
    if (p === 'outline-color') { v = st.getPropertyValue('outline').trim(); var o = colorTokens(v); return o.length ? o[0].text : ''; }
    return '';
  }
  function buildEntries() {
    var list = [];
    eachRule(function (rule, media) {
      if (!/\.hg-light/.test(rule.selectorText)) return;
      splitSel(rule.selectorText).forEach(function (part) {
        if (!/\.hg-light/.test(part)) return;
        var props = [];
        for (var i = 0; i < rule.style.length; i++) {
          var p = rule.style[i];
          if (FG[p] || BGC.test(p) || p === 'background-image' || p === 'box-shadow' || p === 'filter')
            { var vl0 = rule.style.getPropertyValue(p).trim(); if (vl0 === '') vl0 = fromShorthand(rule.style, p); if (vl0 !== '') props.push({ p: p, vl: vl0, imp: rule.style.getPropertyPriority(p) }); }
        }
        if (!props.length) return;
        var q = queryPart(stripLight(part));
        list.push({ part: part.trim(), media: media, q: q, hover: /:(hover|focus|active)/.test(part), base: stripLight(part).replace(/\s+/g, ' '), props: props, resolved: false });
      });
    });
    return list;
  }
  function app() { return document.querySelector('.hg-app'); }
  // Measure the pure-dark value of every pending entry in one synchronous pass (no paint happens in between).
  var stats = { measures: 0, ms: 0, last: 0 };
  function measure(list) {
    var a = app(); if (!a || !list.length) return;
    var t0 = performance.now(); stats.measures++; stats.last = list.length;
    var smap = staticBaseMap();
    var hadLight = a.classList.contains('hg-light'), hadMix = a.classList.contains('hg-mix');
    root.classList.add('hg-bright-measure'); getComputedStyle(a).color;
    if (mixSheet) mixSheet.disabled = true;
    try {
    a.classList.add('hg-light'); a.classList.remove('hg-mix');
    list.forEach(function (e) {
      var els = []; try { els = Array.prototype.slice.call(document.querySelectorAll(e.q.sel), 0, 4); } catch (_) {}
      e._els = els;
      e.props.forEach(function (pr) { if (FG[pr.p] && els[0]) { pr.bgL = effBg(els[0], e.q.pseudo); var cs0 = gcs(els[0], e.q.pseudo); pr.cL = rgba(pr.p.indexOf('--') === 0 ? '' : cs0.getPropertyValue(pr.p)); } });
    });
    a.classList.remove('hg-light');
    list.forEach(function (e) {
      var els = e._els, st = smap[e.base] || null;
      e.props.forEach(function (pr) {
        var vd = null;
        if (e.hover && st && st[pr.p] !== undefined) vd = st[pr.p];
        else if (els.length) {
          var cs = gcs(els[0], e.q.pseudo);
          vd = pr.p.indexOf('--') === 0 ? cs.getPropertyValue(pr.p).trim() : cs.getPropertyValue(pr.p);
          if (FG[pr.p]) { pr.bgD = effBg(els[0], e.q.pseudo); pr.cD = rgba(pr.p.indexOf('--') === 0 ? '' : cs.getPropertyValue(pr.p)); }
        } else if (st && st[pr.p] !== undefined) vd = st[pr.p];
        if (vd !== null && vd !== '') { pr.vd = vd; e.resolved = true; }
      });
      delete e._els;
    });
    } catch (err) { /* never leave the page half-measured */ }
    a.classList.toggle('hg-light', hadLight);
    if (hadMix) a.classList.add('hg-mix');
    if (mixSheet) mixSheet.disabled = false;
    // Keep element transitions off until the next frame's style pass, so measuring never animates anything.
    requestAnimationFrame(function () { root.classList.remove('hg-bright-measure'); });
    stats.ms += performance.now() - t0;
  }
  function polarityFlips(pr) {
    // Normal case: text darker than its background in light, lighter in dark → flip + push to black/white near the middle.
    if (!pr.bgL || !pr.bgD) return true;
    var cl = pr.cL, cd = pr.cD;
    if (!cl || !cd) return true;
    var lightOnLight = lum(cl) > lum(pr.bgL), lightOnDark = lum(cd) > lum(pr.bgD);
    return lightOnLight !== lightOnDark;
  }
  function toRgb(v) {
    if (!probe) { probe = document.createElement('span'); probe.style.display = 'none'; document.body.appendChild(probe); }
    probe.style.color = ''; probe.style.color = v; if (!probe.style.color) return null;
    return rgba(getComputedStyle(probe).color);
  }
  function decl(pr) {
    var vl = pr.vl, vd = pr.vd, B = 'var(--hgb)', iB = '(1 - var(--hgb))', imp = pr.imp ? ' !important' : '';
    if (vd === undefined) return '';
    var fixI = function (v, p) { return /^\s*(initial|unset|revert)\s*$/i.test(v) ? (p === 'background-image' || p === 'box-shadow' || p === 'filter' ? 'none' : (FG[p] ? 'currentcolor' : 'transparent')) : v; };
    vl = fixI(vl, pr.p); vd = fixI(vd, pr.p);
    if (FG[pr.p] && (/currentcolor/i.test(vl) || /currentcolor/i.test(vd))) return '';
    if (pr.p === 'background-image' || pr.p === 'box-shadow') {
      var parts = [];
      if (!isNone(vl)) parts.push(scaleColors(vl, B));
      if (!isNone(vd)) parts.push(scaleColors(vd, iB));
      return pr.p + ':' + (parts.length ? parts.join(',') : 'none') + imp + ';';
    }
    if (pr.p === 'filter') {
      var defs = { brightness: 1, saturate: 1, contrast: 1, opacity: 1, grayscale: 0, sepia: 0, invert: 0 };
      var parse = function (s) { var o = {}; (s || '').replace(/([a-z-]+)\(([\d.]+)%?\)/g, function (_, n, v) { if (n in defs) o[n] = +v; }); return o; };
      var L = parse(vl), D = parse(vd), names = Object.keys(L).concat(Object.keys(D)).filter(function (n, i, a) { return a.indexOf(n) === i; });
      if (!names.length) return 'filter:none' + imp + ';';
      return 'filter:' + names.map(function (n) { var l = n in L ? L[n] : defs[n], d = n in D ? D[n] : defs[n]; return n + '(calc(' + d + ' + ' + (l - d) + ' * var(--hgb)))'; }).join(' ') + ' brightness(calc((1 + var(--hgk) * (0.8 - 1.45 * var(--hgf)))))' + imp + ';';
    }
    if (FG[pr.p]) {
      if (!polarityFlips(pr)) return pr.p + ':color-mix(in srgb,' + vl + ' calc(var(--hgb) * 100%),' + vd + ')' + imp + ';';
      var basev = 'color-mix(in srgb,' + vl + ' calc(var(--hgf) * 100%),' + vd + ')';
      return pr.p + ':color-mix(in srgb,' + basev + ' calc((1 - var(--hgk)) * 100%),var(--hgx))' + imp + ';';
    }
    return pr.p + ':color-mix(in srgb,' + vl + ' calc(var(--hgb) * 100%),' + vd + ')' + imp + ';';
  }
  // Exact cross-fade for shorthand backgrounds: light layers at alpha b on top of the untouched dark background.
  function crossfadeBg(bi, bc) {
    var fx = function (v, img) { return /^\s*(initial|unset|revert)\s*$/i.test(v) ? (img ? 'none' : 'transparent') : v; };
    var li = fx(bi.vl, 1), di = fx(bi.vd, 1), lc = fx(bc.vl, 0), dc = fx(bc.vd, 0), B = 'var(--hgb)';
    var imp = bi.imp || bc.imp ? ' !important' : '', layers = [];
    if (!isNone(li)) layers.push(scaleColors(li, B));
    // Chips that are see-through in dark mode (pills, labels) fade in more slowly, so their text keeps contrast.
    var chip = isNone(di) && (/^\s*transparent\s*$/i.test(dc) || /rgba\(0, 0, 0, 0\)/.test(dc) || (rgba(dc) && rgba(dc)[3] < 0.2));
    var BL = chip ? 'var(--hgb) * var(--hgb) * var(--hgb)' : B;
    if (!/^\s*transparent\s*$/i.test(lc)) { var a = 'color-mix(in srgb,' + lc + ' calc(' + BL + ' * 100%),transparent)'; layers.push('linear-gradient(' + a + ',' + a + ')'); }
    if (!isNone(di)) layers.push(di);
    return 'background-image:' + (layers.length ? layers.join(',') : 'none') + imp + ';background-color:' + dc + imp + ';';
  }
  function mixSelector(part) { return part.replace(/\.hg-light/g, '.hg-light.hg-mix'); }
  function writeSheet() {
    var css = '';
    entries.forEach(function (e) {
      if (!e.resolved) return;
      var bi = null, bc = null;
      e.props.forEach(function (pr) { if (pr.p === 'background-image') bi = pr; else if (pr.p === 'background-color') bc = pr; });
      var body = e.props.map(function (pr) {
        if (bi && bc && bi.vd !== undefined && bc.vd !== undefined && (pr === bi || pr === bc)) return pr === bi ? crossfadeBg(bi, bc) : '';
        if (pr.p === 'filter' && (bi || bc)) return decl(pr).replace(/ brightness\(calc\(\(1 \+ var\(--hgk\)[^;]*?\)\)\)(?=( !important)?;)/, '');
        return decl(pr);
      }).join(''); if (!body) return;
      var r = mixSelector(e.part) + '{' + body + '}';
      css += e.media ? '@media ' + e.media + '{' + r + '}' : r;
    });
    if (!mixSheet) { mixSheet = document.createElement('style'); mixSheet.id = 'hg-brightness-mix'; document.head.appendChild(mixSheet); }
    mixSheet.textContent = css;
  }
  function build() {
    built = true;
    try { entries = buildEntries(); measure(entries); writeSheet(); } catch (_) { entries = []; }
  }
  function resolvePending() {
    var pend = entries.filter(function (e) { if (e.resolved || e.tried > 2) return false; try { return !!document.querySelector(e.q.sel); } catch (_) { return false; } });
    pend.forEach(function (e) { e.tried = (e.tried || 0) + 1; });
    if (pend.length) { measure(pend); writeSheet(); }
  }

  // ---------- applying state ----------
  function mixing() { return anim || (b > 0 && b < 1); }
  function ensureClasses() {
    var a = app(); if (!a) return;
    var light = mixing() ? true : canvasTheme === 'light';
    if (light !== a.classList.contains('hg-light')) a.classList.toggle('hg-light', light);
    if (mixing() !== a.classList.contains('hg-mix')) a.classList.toggle('hg-mix', mixing());
  }
  function syncCanvasTheme() {
    var want = b === 0 ? 'dark' : 'light'; // canvas stays light except fully dark
    if (want === canvasTheme) return;
    var btn = toggleButton(); if (!btn) return;
    programmatic = true; try { btn.click(); } finally { programmatic = false; }
    canvasTheme = want;
  }
  function setB(v, opts) {
    v = clamp(v); opts = opts || {};
    var prev = b; b = v;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (opts.animate && !reduce && root.classList.contains('hg-bright-anim') && prev !== v) {
      anim = true; clearTimeout(animTimer);
      // End the cross-fade only after the --hgb transition has really run (React's re-render can delay the first frame).
      var done = function () { clearTimeout(animTimer); root.removeEventListener('transitionend', onEnd); anim = false; syncCanvasTheme(); ensureClasses(); };
      var onEnd = function (e) { if (e.target === root && e.propertyName === '--hgb') done(); };
      root.addEventListener('transitionend', onEnd);
      requestAnimationFrame(function () { animTimer = setTimeout(done, 400); });
    }
    ensureClasses(); setVars();
    if (!anim) syncCanvasTheme(); // during a cross-fade the canvas theme switches once the fade has finished
    ensureClasses();
    try { nset.call(localStorage, KEY, String(Math.round(b * 100))); } catch (_) {}
    var input = document.querySelector('.hg-bright-pop input');
    if (input && +input.value !== Math.round(b * 100)) input.value = String(Math.round(b * 100));
    var out = document.querySelector('.hg-bright-pop output'); if (out) out.textContent = Math.round(b * 100) + '%';
  }

  // ---------- toggle button: tap toggles (unchanged), hold opens the slider ----------
  function toggleButton() { return document.querySelector('.hg-toolbar-primary button[aria-label="Toggle dark/light mode"]'); }
  function icon(paths) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', '16'); svg.setAttribute('height', '16'); svg.setAttribute('fill', 'none'); svg.setAttribute('aria-hidden', 'true');
    paths.forEach(function (d) { var p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.5'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); svg.appendChild(p); });
    return svg;
  }
  var MOON = ['M21.5 14.0784C20.3003 14.7189 18.9301 15.0821 17.4751 15.0821C12.7491 15.0821 8.91792 11.2509 8.91792 6.52485C8.91792 5.06986 9.28105 3.69968 9.92163 2.5C5.66765 3.49698 2.5 7.31513 2.5 11.8731C2.5 17.1899 6.8101 21.5 12.1269 21.5C16.6849 21.5 20.503 18.3324 21.5 14.0784Z'];
  var SUN = ['M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z', 'M12 2V3.5M12 20.5V22M19.0708 19.0713L18.0101 18.0106M5.98926 5.98926L4.9286 4.9286M22 12H20.5M3.5 12H2M19.0713 4.92871L18.0106 5.98937M5.98975 18.0107L4.92909 19.0714'];
  var pop = null;
  function closePop() { if (!pop) return; pop.remove(); pop = null; root.classList.remove('hg-bright-drag'); document.removeEventListener('pointerdown', outsideDown, true); document.removeEventListener('pointerup', outsideUp, true); document.removeEventListener('pointercancel', outsideCancel, true); document.removeEventListener('keydown', onKey, true); var t = toggleButton(); if (t) t.setAttribute('aria-expanded', 'false'); }
  // Close only on a real tap/click outside (press and release without moving). Scrolling — wheel, trackpad,
  // or touch (which ends in pointercancel or moves) — never closes it.
  var od = null;
  function outsideDown(e) { od = pop && !pop.contains(e.target) ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; }
  function outsideCancel(e) { if (od && e.pointerId === od.id) od = null; }
  function outsideUp(e) {
    if (!od || !pop || e.pointerId !== od.id) return;
    var moved = Math.hypot(e.clientX - od.x, e.clientY - od.y) > 10; od = null;
    if (moved || pop.contains(e.target)) return;
    closePop(); var t = toggleButton(); if (t && t.contains(e.target)) suppressNextClick = true;
  }
  function onKey(e) { if (e.key === 'Escape' && pop) { e.preventDefault(); e.stopPropagation(); closePop(); var t = toggleButton(); if (t) t.focus(); } }
  // Fixed to the viewport: opens just under the button, then stays put while the page scrolls.
  function clampPop(left, top) {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight, pw = pop.offsetWidth, ph = pop.offsetHeight;
    left = Math.max(8, Math.min(left, vw - pw - 8)); top = Math.max(8, Math.min(top, vh - ph - 8));
    pop.style.left = Math.round(left) + 'px'; pop.style.top = Math.round(top) + 'px';
  }
  function placePop(btn) {
    var r = btn.getBoundingClientRect(), below = r.bottom + 8;
    if (below + pop.offsetHeight + 8 > window.innerHeight) below = r.top - pop.offsetHeight - 8; // no room below: open above
    clampPop(r.left, below);
  }
  function openPop(btn) {
    if (pop) return;
    pop = document.createElement('div'); pop.className = 'hg-bright-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Brightness');
    var input = document.createElement('input'), out = document.createElement('output');
    input.type = 'range'; input.min = '0'; input.max = '100'; input.step = '1'; input.value = String(Math.round(b * 100));
    input.setAttribute('aria-label', 'Brightness, dark to light'); out.textContent = Math.round(b * 100) + '%';
    var moon = icon(MOON), sun = icon(SUN); moon.setAttribute('class', 'hg-bright-moon'); sun.setAttribute('class', 'hg-bright-sun');
    pop.append(moon, input, sun, out);
    input.addEventListener('input', function () { setB(+input.value / 100); });
    input.addEventListener('change', function () { setB(+input.value / 100); });
    input.addEventListener('pointerdown', function () { root.classList.add('hg-bright-drag'); });
    var endDrag = function () { root.classList.remove('hg-bright-drag'); };
    input.addEventListener('pointerup', endDrag); input.addEventListener('pointercancel', endDrag); input.addEventListener('lostpointercapture', endDrag);
    input.addEventListener('keydown', function () { root.classList.remove('hg-bright-drag'); });
    document.body.appendChild(pop); placePop(btn); btn.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', outsideDown, true); document.addEventListener('pointerup', outsideUp, true); document.addEventListener('pointercancel', outsideCancel, true); document.addEventListener('keydown', onKey, true);
    input.focus({ preventScroll: true });
  }
  window.addEventListener('resize', function () { if (pop) clampPop(parseFloat(pop.style.left) || 0, parseFloat(pop.style.top) || 0); });
  var holdTimer = null, held = false, sx = 0, sy = 0, suppressNextClick = false;
  function wire(btn) {
    if (btn.__hgHold) return; btn.__hgHold = true;
    btn.classList.add('hg-theme-hold'); btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
    btn.title = (btn.title || '') + ' · hold for brightness';
    btn.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return; held = false; suppressNextClick = false; sx = e.clientX; sy = e.clientY; clearTimeout(holdTimer);
      if (pop) return; // a tap on the button while open just closes the popover
      holdTimer = setTimeout(function () { held = true; openPop(btn); }, HOLD);
    });
    btn.addEventListener('pointermove', function (e) { if (holdTimer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { clearTimeout(holdTimer); holdTimer = null; } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { btn.addEventListener(t, function () { clearTimeout(holdTimer); holdTimer = null; }); });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    btn.addEventListener('click', function (e) {
      if (programmatic) return;
      if (held || suppressNextClick) { held = false; suppressNextClick = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
      // Normal tap: same result as before (flip to the other theme), but faded smoothly; the canvas's own
      // toggle runs once the fade ends, so its re-render never stalls the animation.
      e.preventDefault(); e.stopImmediatePropagation();
      setB(canvasTheme === 'light' ? 0 : 1, { animate: true });
    });
  }

  // ---------- lifecycle ----------
  var queued = false, lastW = window.innerWidth;
  function tick() {
    var a = app(); if (!a) return;
    if (!built) { build(); ensureClasses(); setVars(); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('hg-bright-anim'); }); }); }
    else resolvePending();
    ensureClasses();
    var t = toggleButton(); if (t) wire(t);
  }
  // Re-apply our classes synchronously, before other observers read styles, so React's className writes never cause an extra full restyle.
  new MutationObserver(function () { ensureClasses(); if (queued) return; queued = true; queueMicrotask(function () { queued = false; tick(); }); })
    .observe(document.getElementById('root') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  var rz = null;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (built && Math.abs(window.innerWidth - lastW) > 0) { lastW = window.innerWidth; build(); } }, 150); });
  window.__hgBrightness = { stats: stats, set: function (v) { setB(v / 100); }, get: function () { return Math.round(b * 100); }, open: function () { var t = toggleButton(); if (t) openPop(t); }, close: closePop };
}());
