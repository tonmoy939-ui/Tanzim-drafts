# StatiCrypt setup (password page)

StatiCrypt version installed on the build machine: **staticrypt 3.5.4** (`npm install -g staticrypt@3.5.4`).

No custom template is used: the publish script relies on StatiCrypt's **default** password template
(`$(npm root -g)/staticrypt/lib/password_template.html`), copied verbatim to
`backend-and-pipeline/staticrypt/staticrypt-default-password_template.html`. Only template variables are overridden by CLI flags.

## Password storage
- The password is kept in a private file, `/workspace/.private/board_pw` (mode 600), never committed.
- It is passed through the environment: `STATICRYPT_PASSWORD="$(cat "$PW_FILE")"`. It is never printed.
- In your clone, put your own password in that file (placeholder: `YOUR_BOARD_PASSWORD`).

## Salt / remember-me
- StatiCrypt stores the salt in `.staticrypt.json` in the directory it runs from (the publish repo root).
  The same salt is reused on every publish and is shared with the Drafts Hub, so one "Remember me" unlock covers both.
- `.staticrypt.json` is intentionally **not** included in this export. On a new setup run `staticrypt -s` once
  in the repo root to generate your own salt; after that every run reuses it.

## Exact command used by `publish-board.sh` (index.html)

```bash
PW_FILE=/workspace/.private/board_pw
mkdir -p /tmp/sc-out && rm -f /tmp/sc-out/index.html
STATICRYPT_PASSWORD="$(cat "$PW_FILE")" node "$(npm root -g)/staticrypt/cli/index.js" index.html \
  -d /tmp/sc-out \
  --remember 365 \
  --short \
  --template-title "Tanzim Drafts" \
  --template-instructions "Enter the password to open the board." \
  --template-color-primary "#22D3EE" >/dev/null
grep -q staticrypt /tmp/sc-out/index.html && mv /tmp/sc-out/index.html index.html
```

Flags:
| Flag | Value | Meaning |
|---|---|---|
| `-d` | `/tmp/sc-out` | output directory |
| `--remember` | `365` | show "Remember me"; saved passphrase expires after 365 days |
| `--short` | – | hide the short-password warning |
| `--template-title` | `Tanzim Drafts` | password page title (change to your brand) |
| `--template-instructions` | `Enter the password to open the board.` | text above the input |
| `--template-color-primary` | `#22D3EE` | button colour |
| (`-t`) | not passed | default template |

After encryption, `publish-board.sh` adds these tags to the password page `<head>` (the inner page's own meta tags are encrypted):
```html
<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex"><meta name="googlebot" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
```
Then it copies the encrypted `index.html` to `<BOARD_DATE>.html` (dated archive) and prunes dated pages older than the 7-day window.

## Dated archive encryption (`day-tabs/encrypt-tanzim_drafts_archive.sh`)
Encrypts an already-built, already day-tabs-injected unencrypted board into `<DATE>.html` without touching `index.html` or pushing.
It runs StatiCrypt from the repo root so the same salt config is reused:

```bash
(
  cd "$ROOT"
  STATICRYPT_PASSWORD="$(cat "$PW_FILE")" node "$(npm root -g)/staticrypt/cli/index.js" "$WORKDIR/index.html" -d "$WORKDIR/out" --remember 365 --short --template-title "Tanzim Drafts" --template-instructions "Enter the password to open the board." --template-color-primary "#22D3EE" >/dev/null
)
```

## Decrypting (for maintenance only)
```bash
STATICRYPT_PASSWORD="YOUR_BOARD_PASSWORD" staticrypt index.html --decrypt -d decrypted
```
