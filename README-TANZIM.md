# Tanzim Drafts — local build (Dec 24, 2026)

Local-only copy of the drafts board, rebranded for @Tanzim939 (AI Tools · Marketing · UI/UX Design). Nothing has been published.

- Open: serve this folder (e.g. `python3 -m http.server 8765`) and open index.html. `2026-12-24.html` is the identical dated page.
- Tabs: Post Drafts (10 slots, Draft + V1–V4 scored out of 10), UI (10 slots, placeholder images), Reply Drafts (15 placeholder cards with the breakdown panel).
- Data: showcase-img/previews-library.json (UI tab), reply-drafts/cards.json (Reply Drafts).
- Storage keys use the `tanzim_drafts_` prefix. Supabase stays as YOUR_SUPABASE_URL / YOUR_SUPABASE_ANON_KEY placeholders.
- Pipeline: backend-and-pipeline/ (publish-board.sh, inject.py, StatiCrypt setup, Supabase schema). The canvas authoring source still holds the original Hugeicons sample content, and a rebuild from it would not carry the Tanzim changes; edit index.html directly or update the canvas source first.
- Reference docs and duplicate source copies removed from this folder are kept in /workspace/tanzim-draft-board-work/.
