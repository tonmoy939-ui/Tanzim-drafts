/* Shared 3-day tab bar for the draft boards. No secrets. */
(function (root) {
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

  function dhakaToday() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
  }
  function isDay(value) { return typeof value === 'string' && DAY_RE.test(value); }
  function uniqueSorted(days) {
    return Array.from(new Set((days || []).filter(isDay))).sort();
  }
  function pick(availableDays, today, limit) {
    var cap = limit == null ? 3 : limit;
    var now = today || dhakaToday();
    return uniqueSorted(availableDays).filter(function (d) { return d <= now; }).slice(-cap);
  }
  function label(iso, today) {
    if (!isDay(iso)) return '';
    var now = today || dhakaToday();
    if (iso === now) return 'Today';
    var parts = iso.split('-').map(Number);
    return parts[2] + ' ' + MONTHS[parts[1] - 1];
  }
  function hrefFromMap(map, iso, todayHref) {
    if (todayHref && iso === dhakaToday()) return todayHref;
    if (map && map[iso]) return map[iso];
    return '?date=' + encodeURIComponent(iso);
  }
  function buildNav(tabs, activeDate, hrefFor, today) {
    var nav = document.createElement('nav');
    nav.className = 'hg-day-tabs';
    nav.setAttribute('aria-label', 'Board dates');
    tabs.forEach(function (d) {
      var a = document.createElement('a');
      a.className = 'hg-day-tab';
      a.href = hrefFor(d);
      a.textContent = label(d, today);
      if (d === activeDate) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });
    return nav;
  }
  function mount(opts) {
    opts = opts || {};
    var today = opts.today || dhakaToday();
    var tabs = pick(opts.dates || [], today, opts.limit);
    if (!tabs.length) return null;
    var activeDate = isDay(opts.activeDate) ? opts.activeDate : tabs[tabs.length - 1];
    var hrefFor = typeof opts.hrefFor === 'function'
      ? opts.hrefFor
      : function (iso) { return hrefFromMap(opts.hrefs, iso, opts.todayHref); };
    var selector = opts.rootSelector || '.hg-app';
    var inserted;
    function place() {
      var root = document.querySelector(selector);
      if (!root) return false;
      var existing = root.querySelector(':scope > .hg-day-tabs');
      if (existing) existing.remove();
      inserted = buildNav(tabs, activeDate, hrefFor, today);
      root.insertBefore(inserted, root.firstChild);
      return true;
    }
    if (place()) return inserted;
    var obs = new MutationObserver(function () {
      if (place()) obs.disconnect();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { try { obs.disconnect(); } catch (_) {} }, 15000);
    return inserted;
  }
  root.HgDayTabs = { dhakaToday: dhakaToday, isDay: isDay, pick: pick, label: label, mount: mount };
})(typeof window !== 'undefined' ? window : globalThis);
