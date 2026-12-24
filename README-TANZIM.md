# Tanzim Drafts — local build (Dec 24, 2026)

Local-only copy of the drafts board, rebranded for @Tanzim939 (AI Tools · Marketing · UI/UX Design). Nothing has been published.

- Open: serve this folder (e.g. `python3 -m http.server 8765`) and open index.html. `2026-12-24.html` is the identical dated page.
- Tabs: Post Drafts (10 slots, Draft + V1–V4 scored out of 10), UI (10 slots, placeholder images), Reply Drafts (15 placeholder cards with the breakdown panel).
- Data: showcase-img/previews-library.json (UI tab), reply-drafts/cards.json (Reply Drafts).
- Storage keys use the `tanzim_drafts_` prefix. Supabase stays as YOUR_SUPABASE_URL / YOUR_SUPABASE_ANON_KEY placeholders.
- Pipeline: backend-and-pipeline/ (publish-board.sh, inject.py, StatiCrypt setup, Supabase schema). The canvas authoring source still holds the original Hugeicons sample content, and a rebuild from it would not carry the Tanzim changes; edit index.html directly or update the canvas source first.
- Reference docs and duplicate source copies removed from this folder are kept in /workspace/tanzim-draft-board-work/.

## Permanent archive + date selector (Dec 24, 2026)
- `archive.js` + `archive.css` add a **Date** selector (Today · previous dates, newest first · All) to Post Drafts, UI and Reply Drafts. **All** shows one page grouped by day, newest first: `Today · …`, `Yesterday · …`, then `Weekday, Mon DD, YYYY`.
- Archive data: `archive/index.json` (dates + which tabs each date has) and `archive/days/YYYY-MM-DD.json` (`posts` {rows, ratings, context}, `ui` items, `replies` cards).
- Add a new day without touching older days: `python3 backend-and-pipeline/archive-append.py --date YYYY-MM-DD --snapshot-posts --from-live`. Saved content for a date is kept unless `--replace-day` is passed (that only replaces that one date). Nothing is deleted unless Tanzim asks.
- The UI tab also picks up items in `showcase-img/previews-library.json` by their `date`, and Reply Drafts picks up cards by `dateAdded`, so appended items show up even before they are copied into the archive.
- The old single "Today" day pill at the top is hidden (the per-tab selector replaces it).
- Archived days are shown read-only (Copy, Post on X, context/caption i buttons, image zoom and reply breakdowns still work).
