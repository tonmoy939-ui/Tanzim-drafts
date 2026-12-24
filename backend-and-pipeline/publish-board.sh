#!/usr/bin/env bash
# Publish Tanzim Drafts board to GitHub Pages.
# Usage: /workspace/publish-board.sh <canvas-source.txt|tsx>
#   Arg is a ReadCanvas export (with or without untrusted wrappers) or plain TSX
#   that imports from "grok/canvas". Builds standalone index.html, commits, pushes
#   to YOUR_GITHUB_USER/YOUR_REPO_NAME (main), which serves https://YOUR_GITHUB_USER.github.io/YOUR_REPO_NAME/
set -euo pipefail

SRC="${1:-}"
if [[ -z "$SRC" || ! -f "$SRC" ]]; then
  echo "Usage: $0 <canvas-source.txt|tsx>" >&2
  exit 1
fi

ROOT="${BOARD_BUILD_ONLY_DIR:-/workspace/tanzim_drafts_board-publish}"
WORKDIR=$(mktemp -d)
trap 'rm -rf "$WORKDIR"' EXIT

python3 - "$SRC" "$WORKDIR" <<'PY'
import re, sys
from pathlib import Path
src_path, work = Path(sys.argv[1]), Path(sys.argv[2])
raw = src_path.read_text()
# Strip untrusted / redacted fences and ReadCanvas header
raw = re.sub(r"</?cursor_untrusted[^>]*>", "", raw)
lines = raw.splitlines()
start = 0
for i, line in enumerate(lines):
    if line.startswith("import ") or (line.startswith("const {") and "React" in line) or line.startswith("// DAILY DATA"):
        # Prefer first import from grok/canvas or already-converted React
        if line.startswith("import ") or line.startswith("const {"):
            start = i
            break
        if line.startswith("// DAILY"):
            start = i
body = "\n".join(lines[start:]).rstrip() + "\n"
# Drop trailing non-code chatter after closing brace of App if any wrapper text remains
# Keep as-is; esbuild will fail loudly if junk remains.

# Drop type-only import
body = re.sub(r'^import type \{[^}]+\}\s+from ["\']grok/canvas["\'];\s*\n', '', body, flags=re.M)
# Replace value import
body = re.sub(
    r'^import \{([^}]+)\}\s+from ["\']grok/canvas["\'];\s*\n',
    r'const {\1} = React;\n',
    body,
    flags=re.M,
)
# If still no React destructure but uses hooks, inject
if " = React;" not in body and "useState" in body:
    body = 'const { useState, useEffect, useMemo, useRef } = React;\n' + body

body = re.sub(r'export\s+default\s+function\s+App\s*\(', 'function App(', body)
# Quote toggle (Nov 25, 2026): adds `quote` to per-card feedback + Quote checkbox left of Post on X.
sys.path.insert(0, '/workspace/quote-feature'); import quote_bridge
body = quote_bridge.apply(body)
if "ReactDOM.createRoot" not in body:
    body = body.rstrip() + "\n\nReactDOM.createRoot(document.getElementById('root')).render(<App/>);\n"

# Website-only edit bridge: the source Canvas is never changed.
# Keep native card Copy / Post / feedback handlers pointed at the edited text.
card_line = next((line for line in body.splitlines() if line.startswith('function cardsFor(')), None)
if not card_line or '}return out}' not in card_line:
    raise SystemExit('Website edit bridge: cardsFor source changed; refusing an incomplete build')
patched_card_line = card_line.replace('}return out}', '}return out.map(c=>{const text=window.__boardEditedText(c.id,c.text);return {...c,text,url:"https://x.com/intent/post?text="+encodeURIComponent(text)}})}')
body = body.replace(card_line, patched_card_line, 1)
app_anchor = 'function App(){'
if app_anchor not in body: raise SystemExit('Website edit bridge: App anchor missing')
body = body.replace(app_anchor, app_anchor + '\nconst [websiteEditRevision,setWebsiteEditRevision]=useState(0);\nuseEffect(()=>{const changed=()=>setWebsiteEditRevision(v=>v+1);window.addEventListener("hg-edits-changed",changed);return()=>window.removeEventListener("hg-edits-changed",changed)},[]);\n', 1)
memo_anchor = 'const allCards=useMemo(()=>ROWS.flatMap(r=>cardsFor(r).map(c=>({slot:r.Slot||"",c}))),[]);'
if memo_anchor not in body: raise SystemExit('Website edit bridge: allCards anchor missing')
body = body.replace(memo_anchor, memo_anchor.replace('[]);', '[websiteEditRevision]);'), 1)

# Shim uncommon grok/canvas exports if referenced as values (none expected)
# Leave type names; esbuild strips them.

tsx = work / "board.tsx"
tsx.write_text(body)
print("prepared", tsx, "bytes", tsx.stat().st_size)
PY

npx -y esbuild@0.24.0 "$WORKDIR/board.tsx" \
  --loader:.tsx=tsx --jsx=transform --target=es2020 \
  --outfile="$WORKDIR/board.js"

python3 - "$WORKDIR/board.js" "$ROOT/index.html" <<'PY'
from pathlib import Path
import sys
# Load public REST configuration (publishable key only; never service_role/secret).
config = {}
for line in Path('/workspace/board-sync/supabase.env').read_text().splitlines():
    if line and not line.startswith('#'):
        k, v = line.split('=', 1); config[k] = v
js = Path(sys.argv[1]).read_text().replace("</script>", "<\\/script>")
sync = Path('/workspace/board-sync/sync-layer.js').read_text()
import re as _re
match = _re.search(r'const DATE = "([^"]+)";', js)
if not match: raise SystemExit('Board DATE not found')
sync = sync.replace('__DATE__', match.group(1)).replace('__SUPABASE_URL__', config['SUPABASE_URL']).replace('__SUPABASE_KEY__', config['SUPABASE_PUBLISHABLE_KEY'])
from pathlib import Path
import sys
js = Path(sys.argv[1]).read_text().replace("</script>", "<\\/script>")
render_call = "ReactDOM.createRoot(document.getElementById(\"root\")).render(/* @__PURE__ */ React.createElement(App, null));"
async_render = "Promise.resolve(window.__boardStart).catch(function(){}).then(function(){ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));});"
if render_call not in js: raise SystemExit('Board render call not found')
js = js.replace(render_call, async_render)
html = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex"><meta name="googlebot" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<title>Tanzim Drafts</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%2322D3EE%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M2 9.5H22%27/%3E%3Cpath d=%27M20.5 9.5H3.5L4.23 15.37C4.6 18.29 4.78 19.75 5.77 20.62C6.77 21.5 8.24 21.5 11.18 21.5H12.82C15.76 21.5 17.23 21.5 18.23 20.62C19.22 19.75 19.4 18.29 19.77 15.37L20.5 9.5Z%27/%3E%3Cpath d=%27M5 9C5 5.41 8.13 2.5 12 2.5C15.87 2.5 19 5.41 19 9%27/%3E%3C/svg%3E">
<script crossorigin src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"></script>
<script crossorigin src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<style>html,body{margin:0;background:#f7f7f8;color:#202124;font-family:system-ui,-apple-system,sans-serif}</style>
<style id="hg-quote-css">""" + Path('/workspace/quote-feature/quote.css').read_text() + """</style>
</head>
<body>
<div id="root"></div>
<script>
""" + sync + """
</script>
<script>
""" + js + """
</script>
</body>
</html>
"""
out = Path(sys.argv[2])
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html)
print("wrote", out, out.stat().st_size)
PY


python3 /workspace/day-tabs/inject.py "$ROOT/index.html" --mode hugeicons --write
BOARD_DATE="$(python3 -c "import re,sys; from pathlib import Path; m=re.search(r'const DATE = \"(\d{4}-\d{2}-\d{2})\"', Path(sys.argv[1]).read_text());
assert m, 'Board DATE not found'; print(m.group(1))" "$ROOT/index.html")"
export BOARD_DATE
echo "Board date: $BOARD_DATE"

# Never write repository files or publish when running an isolated local build.
if [[ -n "${BOARD_BUILD_ONLY_DIR:-}" ]]; then
  echo "Local website build complete (not published): $ROOT/index.html"
  exit 0
fi

cd "$ROOT"
if [[ ! -d .git ]]; then
  git init -b main
  git remote add origin https://github.com/YOUR_GITHUB_USER/YOUR_REPO_NAME.git
fi
gh auth setup-git >/dev/null
git config user.email "YOUR_GITHUB_USER@users.noreply.github.com"
git config user.name "YOUR_GITHUB_USER"
# Do not add a README; the repo stays public without one.
# Password-protect: encrypt index.html (password in /workspace/.private/board_pw)
PW_FILE=/workspace/.private/board_pw
if [[ ! -s "$PW_FILE" ]]; then echo "Missing board password file; refusing to publish unencrypted." >&2; exit 1; fi
mkdir -p /tmp/sc-out && rm -f /tmp/sc-out/index.html
STATICRYPT_PASSWORD="$(cat "$PW_FILE")" node "$(npm root -g)/staticrypt/cli/index.js" index.html -d /tmp/sc-out --remember 365 --short --template-title "Tanzim Drafts" --template-instructions "Enter the password to open the board." --template-color-primary "#22D3EE" >/dev/null
grep -q staticrypt /tmp/sc-out/index.html && mv /tmp/sc-out/index.html index.html
# Keep search engines off the password page itself (inner meta tags are encrypted).
python3 - <<'PYMETA'
from pathlib import Path
p = Path('index.html'); h = p.read_text()
tags = '<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex"><meta name="googlebot" content="noindex,nofollow"><meta name="referrer" content="no-referrer">'
if 'name="robots"' not in h.split('</head>')[0]:
    h = h.replace('<head>', '<head>' + tags, 1) if '<head>' in h else h.replace('</head>', tags + '</head>', 1)
    p.write_text(h)
PYMETA
grep -q staticrypt index.html || { echo "Encryption failed; not publishing." >&2; exit 1; }
# Dated archive of today's encrypted board. Slack/stable URL stays on index.html.
cp -f index.html "$BOARD_DATE.html"
python3 - <<'PY'
from pathlib import Path
import os, sys
sys.path.insert(0, '/workspace/day-tabs')
from inject import prune_dated
removed = prune_dated(Path('.'), os.environ['BOARD_DATE'], 7)
for p in removed:
    print('pruned', p.name)
PY
git add index.html "$BOARD_DATE.html"
git add -u -- '*.html' 2>/dev/null || true
# New dated archives in the 7-day window (untracked until this add)
git add -- [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9].html
if git diff --cached --quiet; then
  echo "No changes to publish."
  exit 0
fi
git commit -m "Update board $(date -u +%Y-%m-%dT%H:%MZ)"
git push origin HEAD:refs/heads/main
echo "Published: https://YOUR_GITHUB_USER.github.io/YOUR_REPO_NAME/"
echo "Archive: https://YOUR_GITHUB_USER.github.io/YOUR_REPO_NAME/${BOARD_DATE}.html"
