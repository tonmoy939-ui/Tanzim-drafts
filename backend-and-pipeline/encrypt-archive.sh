#!/usr/bin/env bash
# Encrypt an already-injected unencrypted Tanzim Drafts board into a dated Pages file.
# Does not update index.html or push. Never prints the password.
set -euo pipefail
SRC="${1:-}"
if [[ -z "$SRC" || ! -f "$SRC" ]]; then
  echo "Usage: $0 <unencrypted-index.html>" >&2
  exit 1
fi
ROOT=/workspace/tanzim_drafts_board-publish
PW_FILE=/workspace/.private/board_pw
if [[ ! -s "$PW_FILE" ]]; then echo "Missing board password file; refusing to write unencrypted." >&2; exit 1; fi
DATE="$(python3 -c "import re,sys; from pathlib import Path; m=re.search(r'const DATE = \"(\d{4}-\d{2}-\d{2})\"', Path(sys.argv[1]).read_text());
assert m, 'Board DATE not found'; print(m.group(1))" "$SRC")"
test -n "$DATE"
WORKDIR=$(mktemp -d)
trap 'rm -rf "$WORKDIR"' EXIT
cp "$SRC" "$WORKDIR/index.html"
# Run from ROOT so the existing Staticrypt salt config is reused (shared remember-me).
(
  cd "$ROOT"
  STATICRYPT_PASSWORD="$(cat "$PW_FILE")" node "$(npm root -g)/staticrypt/cli/index.js" "$WORKDIR/index.html" -d "$WORKDIR/out" --remember 365 --short --template-title "Tanzim Drafts" --template-instructions "Enter the password to open the board." --template-color-primary "#22D3EE" >/dev/null
)
python3 - "$WORKDIR/out/index.html" "$ROOT/$DATE.html" <<'PY'
from pathlib import Path
import sys
src, dest = Path(sys.argv[1]), Path(sys.argv[2])
h = src.read_text()
if 'staticrypt' not in h:
    raise SystemExit('Encryption failed; not writing archive')
tags = '<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex"><meta name="googlebot" content="noindex,nofollow"><meta name="referrer" content="no-referrer">'
if 'name="robots"' not in h.split('</head>')[0]:
    h = h.replace('<head>', '<head>' + tags, 1) if '<head>' in h else h.replace('</head>', tags + '</head>', 1)
dest.write_text(h)
print('wrote', dest, dest.stat().st_size)
PY
