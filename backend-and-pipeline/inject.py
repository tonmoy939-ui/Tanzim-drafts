#!/usr/bin/env python3
"""Inject the 3-day tab bar into an unencrypted board HTML file. No secrets."""
from __future__ import annotations
import argparse, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CSS = (ROOT / 'tabs.css').read_text()
JS = (ROOT / 'tabs.js').read_text()

def extract_date(html: str) -> str:
    m = re.search(r'const DATE = "(\d{4}-\d{2}-\d{2})"', html)
    if not m:
        raise SystemExit('Board DATE not found')
    return m.group(1)

def inject(html: str, *, mode: str, date: str | None = None, latest_href: str | None = None, hrefs: dict | None = None) -> str:
    date = date or extract_date(html)
    latest = latest_href or "./"
    hrefs = hrefs or {}
    if 'id="hg-day-tabs-css"' not in html:
        if '</head>' not in html:
            raise SystemExit('No </head> in board HTML')
        html = html.replace('</head>', '<style id="hg-day-tabs-css">' + CSS + '</style></head>', 1)
    # Idempotent: replace previous injector if present
    html = re.sub(r'\n?<script id="hg-day-tabs-js">[\s\S]*?</script>\s*', '\n', html, count=1)
    boot = {
        'hugeicons': f"""
window.__BOARD_DATE__={date!r};
window.__DAY_TABS_MODE__='hugeicons';
(function(){{
  var active=window.__BOARD_DATE__;
  var today=HgDayTabs.dhakaToday();
  function exists(url){{
    return fetch(url,{{method:'HEAD',cache:'no-store'}}).then(function(r){{return r.ok;}})
      .catch(function(){{return fetch(url,{{method:'GET',cache:'no-store'}}).then(function(r){{return r.ok;}}).catch(function(){{return false;}});}});
  }}
  function lastDays(n){{
    var out=[], start=new Date(today+'T12:00:00+06:00');
    for(var i=0;i<n;i++){{
      out.push(new Intl.DateTimeFormat('en-CA',{{timeZone:'Asia/Dhaka'}}).format(new Date(start.getTime()-i*86400000)));
    }}
    return out;
  }}
  Promise.all(lastDays(14).map(function(iso){{
    return exists('./'+iso+'.html').then(function(ok){{return ok?iso:null;}});
  }})).then(function(found){{
    found=found.filter(Boolean);
    if(active && found.indexOf(active)<0) found.push(active);
    HgDayTabs.mount({{
      dates:found,
      activeDate:active,
      hrefFor:function(iso){{ return iso===today ? './' : './'+iso+'.html'; }}
    }});
  }});
}})();
""",
        'linkedin': f"""
window.__BOARD_DATE__={date!r};
window.__DAY_TABS_MODE__='linkedin';
(function(){{
  var active=window.__BOARD_DATE__;
  var today=HgDayTabs.dhakaToday();
  var latest=window.__DAY_TABS_LATEST__ || {latest!r};
  function exists(url){{
    return fetch(url,{{method:'HEAD',cache:'no-store'}}).then(function(r){{return r.ok;}})
      .catch(function(){{return fetch(url,{{method:'GET',cache:'no-store'}}).then(function(r){{return r.ok;}}).catch(function(){{return false;}});}});
  }}
  function lastDays(n){{
    var out=[], start=new Date(today+'T12:00:00+06:00');
    for(var i=0;i<n;i++){{
      out.push(new Intl.DateTimeFormat('en-CA',{{timeZone:'Asia/Dhaka'}}).format(new Date(start.getTime()-i*86400000)));
    }}
    return out;
  }}
  Promise.all(lastDays(14).map(function(iso){{
    return exists('./'+iso+'.html').then(function(ok){{return ok?iso:null;}});
  }})).then(function(found){{
    found=found.filter(Boolean);
    if(active && found.indexOf(active)<0) found.push(active);
    found.sort();
    var latestDate=found[found.length-1];
    HgDayTabs.mount({{
      dates:found,
      activeDate:active,
      hrefFor:function(iso){{ return iso===latestDate ? latest : './'+iso+'.html'; }}
    }});
  }});
}})();
""",
        'noman': f"""
window.__BOARD_DATE__={date!r};
window.__DAY_TABS_MODE__='noman';
(function(){{
  var active=window.__BOARD_DATE__;
  var hrefs=window.__DAY_TABS_HREFS__ || {hrefs!r};
  var dates=Object.keys(hrefs);
  if(active && dates.indexOf(active)<0) dates.push(active);
  HgDayTabs.mount({{
    dates:dates,
    activeDate:active,
    hrefFor:function(iso){{ return hrefs[iso] || '#'; }}
  }});
}})();
""",
        'siam': '/* siam mounts from the shell loader */',
    }[mode]
    snippet = '<script id="hg-day-tabs-js">\n' + JS + '\n' + boot + '\n</script>\n'
    if '</body>' in html:
        html = html.replace('</body>', snippet + '</body>', 1)
    else:
        html += snippet
    # Drafts Hub board extras (DoT cards, slots, self-rating, Approved bar, 7-day tabs, undo). One shared file, no secrets;
    # the board works unchanged if it fails to load. Idempotent.
    html = re.sub(r'<script id="hub-board-ext"[^>]*></script>', '', html)
    ext_tag = '<script id="hub-board-ext" src="https://YOUR_GITHUB_USER.github.io/YOUR_HUB_REPO_NAME/board-ext.js" async></script>'
    html = html.replace('</body>', ext_tag + '</body>', 1) if '</body>' in html else html + ext_tag
    return html

def prune_dated(directory: Path, today: str, keep_days: int = 7) -> list[Path]:
    """Delete YYYY-MM-DD.html older than keep_days. Never touches index.html."""
    from datetime import date, timedelta
    y, m, d = map(int, today.split('-'))
    cutoff = date(y, m, d) - timedelta(days=keep_days - 1)
    removed = []
    for p in sorted(directory.glob('[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9].html')):
        ds = p.stem
        yy, mm, dd = map(int, ds.split('-'))
        if date(yy, mm, dd) < cutoff:
            p.unlink()
            removed.append(p)
    return removed

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('html')
    ap.add_argument('--mode', required=True, choices=['hugeicons','linkedin','noman','siam'])
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--latest-href', default=None)
    ap.add_argument('--hrefs', default=None, help='JSON object of YYYY-MM-DD to relative href')
    args = ap.parse_args()
    path = Path(args.html)
    hrefs=json.loads(args.hrefs) if args.hrefs else None
    out = inject(path.read_text(), mode=args.mode, latest_href=args.latest_href, hrefs=hrefs)
    if args.write:
        path.write_text(out)
        print('injected', path, 'date', extract_date(out))
    else:
        print(out)
