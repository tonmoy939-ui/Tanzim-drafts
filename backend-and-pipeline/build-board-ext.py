#!/usr/bin/env python3
"""Build board-ext.js (the hub's board extras for DIRECT board links) from the hub source. No secrets:
placeholders are blanked and the cloud client config is read from each board page at runtime."""
import hashlib, json, re, sys, datetime
from pathlib import Path
src = Path(sys.argv[1]).read_text(); out = Path(sys.argv[2])
scripts = re.findall(r'<script>\n(.*?)</script>', src, re.S)
js = max(scripts, key=len)
assert 'var EXT = ' in js and 'function extBoot' in js, 'hub source has no direct-board mode'
js = js.replace('"__HUB_PW__"', '""').replace("'__NOMAN_URL__'", "''").replace("'__LINKEDIN_URL__'", "''")
head = src.split('</head>', 1)[0]
a = head.index('    .hub-drag-layer{'); b = head.index('</style>', a)
css = re.sub(r'\s+', ' ', head[a:b]).strip()
body = js.strip()
ver = hashlib.sha256(body.encode()).hexdigest()[:10]
pre = f"""/* Drafts Hub board extras for direct board links: DoT cards, + Add more slots, DoT self-rating, Approved bar, 7-day tabs, undo, cloud sync.
   Version {ver} built {datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M')}Z from the hub source. No secrets in this file: the cloud client config
   is read from the board page itself at runtime. If this file fails to load or throws, the board works exactly as before. */
(function () {{
  try {{
    if (window.__hubExtLoaded) return;
    var p = location.pathname;
    var id = /^\\/YOUR_REPO_NAME\\//.test(p) ? 'hugeicons' : /^\\/siam-drafts-app\\//.test(p) ? 'siam' : /^\\/noman-drafts\\//.test(p) ? 'noman' : /^\\/masum-linkedin-drafts\\//.test(p) ? 'linkedin' : null;
    if (!id) return;
    try {{ if (window.top !== window && /^\\/YOUR_HUB_REPO_NAME(\\/|$)/.test(window.top.location.pathname)) return; }} catch (eTop) {{}}   // inside the hub: the hub applies the same extras itself
    try {{ if (window.top !== window && /hub-snap/.test(location.hash)) return; }} catch (eSnap) {{}}   // hidden snapshot frame used by the Approved bar: stay out of it
    window.__hubExtLoaded = id; window.__hubExtVersion = '{ver}';
    window.__HUB_EXT_BOARD__ = id;
    window.__HUB_EXT_CSS__ = {json.dumps(css)};
  }} catch (e0) {{ return; }}
  try {{
"""
post = """
  } catch (e1) { try { console.warn('drafts hub extras disabled:', e1); } catch (e2) {} }
})();
"""
out.write_text(pre + body + post)
print('board-ext.js', ver, out.stat().st_size)
