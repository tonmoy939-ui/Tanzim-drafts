#!/usr/bin/env python3
"""Append one day to the Tanzim Drafts permanent archive (never removes other days).

Usage:
  python3 backend-and-pipeline/archive-append.py --date YYYY-MM-DD [--posts posts.json] [--ui ui.json] [--replies cards.json]
                                                [--snapshot-posts] [--from-live] [--replace-day]

  --posts         JSON file: {"rows":[...], "ratings":{...}, "context":{...}}, or a list of ROWS, or a full board
                  HTML page (index.html / YYYY-MM-DD.html) whose embedded ROWS/RATINGS/CONTEXT are extracted.
  --snapshot-posts  take Post Drafts from the board's current index.html.
  --ui            UI items JSON (list or {"items":[...]}). Default with --from-live: items in
                  showcase-img/previews-library.json dated --date.
  --replies       reply cards JSON (list). Default with --from-live: cards in reply-drafts/cards.json for --date.
  --from-live     fill any tab not given explicitly from the live files.
  --replace-day   allow replacing content already saved for THIS date and tab (off by default, so a saved
                  day is never overwritten by accident). Other dates are never touched.

Only tabs passed (or found with --from-live) are written. Existing content for the same date+tab is kept
unless --replace-day is given. archive/index.json gains the date; no other date is removed.
"""
import argparse, json, os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ARCH = ROOT / "archive"
DAYS = ARCH / "days"
INDEX = ARCH / "index.json"
DAY_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def load(p, default=None):
    try:
        return json.loads(Path(p).read_text())
    except FileNotFoundError:
        return default


def save(p, data):
    p = Path(p)
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    os.replace(tmp, p)


def extract_posts_from_html(path):
    h = Path(path).read_text()
    s = h.find("<script>const{useState")
    if s < 0:
        raise SystemExit("could not find the board app script in " + str(path))
    code = h[s:]
    def between(a, b):
        i = code.index(a)
        j = code.index(b, i + len(a))
        return code[i + len(a):j]
    import subprocess
    js = "const rows=%s;const ratings=%s;const context=%s;process.stdout.write(JSON.stringify({rows,ratings,context}));" % (
        between("ROWS=", ",RATINGS="), between("RATINGS=", ",TRENDING="), between(",CONTEXT=", ",TIPS="))
    out = subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def norm_posts(src):
    if str(src).endswith(".html"):
        return extract_posts_from_html(src)
    d = load(src)
    if isinstance(d, list):
        return {"rows": d, "ratings": {}, "context": {}}
    if isinstance(d, dict) and isinstance(d.get("rows"), list):
        return {"rows": d["rows"], "ratings": d.get("ratings") or {}, "context": d.get("context") or {}}
    raise SystemExit("posts file must be a list of rows, {rows:[...]}, or a board HTML page")


def norm_list(src):
    d = load(src)
    if isinstance(d, dict):
        d = d.get("items", d.get("cards"))
    if not isinstance(d, list):
        raise SystemExit(str(src) + " must be a JSON list")
    return d


def reply_day(c, fallback):
    d = str(c.get("dateAdded") or c.get("addedAt") or "")[:10]
    if DAY_RE.match(d):
        return d
    p = str((c.get("post") or {}).get("postedAt") or "")[:10]
    return p if DAY_RE.match(p) else fallback


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--date", required=True)
    ap.add_argument("--posts")
    ap.add_argument("--snapshot-posts", action="store_true")
    ap.add_argument("--ui")
    ap.add_argument("--replies")
    ap.add_argument("--from-live", action="store_true")
    ap.add_argument("--replace-day", action="store_true")
    a = ap.parse_args()
    if not DAY_RE.match(a.date):
        raise SystemExit("--date must be YYYY-MM-DD")
    DAYS.mkdir(parents=True, exist_ok=True)

    new = {}
    if a.posts:
        new["posts"] = norm_posts(a.posts)
    elif a.snapshot_posts:
        new["posts"] = extract_posts_from_html(ROOT / "index.html")
    if a.ui:
        new["ui"] = norm_list(a.ui)
    elif a.from_live:
        lib = load(ROOT / "showcase-img" / "previews-library.json", {}) or {}
        items = lib.get("items", []) if isinstance(lib, dict) else lib
        new["ui"] = [it for it in items if str(it.get("date") or "") == a.date]
    if a.replies:
        new["replies"] = norm_list(a.replies)
    elif a.from_live:
        cards = load(ROOT / "reply-drafts" / "cards.json", []) or []
        if isinstance(cards, dict):
            cards = cards.get("cards", [])
        new["replies"] = [c for c in cards if reply_day(c, "") == a.date]
    new = {k: v for k, v in new.items() if v}
    if not new:
        raise SystemExit("nothing to add for " + a.date)

    day_path = DAYS / (a.date + ".json")
    day = load(day_path, None) or {"version": 1, "date": a.date}
    before_files = sorted(p.name for p in DAYS.glob("*.json"))
    report = []
    for tab, val in new.items():
        if tab in day and day[tab] and not a.replace_day:
            report.append(f"{tab}: already saved for {a.date}, kept (use --replace-day to replace this day only)")
            continue
        day[tab] = val
        n = len(val["rows"]) if tab == "posts" else len(val)
        report.append(f"{tab}: saved {n} for {a.date}")
    save(day_path, day)

    idx = load(INDEX, None) or {"version": 1, "days": {}}
    idx.setdefault("days", {})
    flags = idx["days"].get(a.date, {})
    for tab in ("posts", "ui", "replies"):
        if day.get(tab):
            flags[tab] = True
    idx["days"][a.date] = flags
    # index also lists every day file present, so an older day can never drop out of the index
    for p in DAYS.glob("*.json"):
        if DAY_RE.match(p.stem) and p.stem not in idx["days"]:
            d = load(p, {}) or {}
            idx["days"][p.stem] = {t: bool(d.get(t)) for t in ("posts", "ui", "replies")}
    save(INDEX, idx)
    after_files = sorted(p.name for p in DAYS.glob("*.json"))
    missing = set(before_files) - set(after_files)
    if missing:
        raise SystemExit("archive day files went missing: " + ", ".join(sorted(missing)))
    print("\n".join(report))
    print("archive days:", ", ".join(sorted(idx["days"], reverse=True)))


if __name__ == "__main__":
    main()
