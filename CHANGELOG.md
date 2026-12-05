# Changelog

Every push to `main` gets a version (`vMAJOR.MINOR.PATCH`), kept as a `release/vX.Y.Z` branch pointing at that version's commit.

## v1.0.3 — 2026-12-05
- Add `media/Azizi-AI-Search-Showcase.mp4`: a 3:01 showcase of the website and AI search
  (1080p, 30 fps, voice-over and ambient music). The website itself is unchanged.

## v1.0.2 — 2026-12-05
- Fix overlapping text on phones. Opened directly on a phone or tablet, the page now tells the browser
  it is 1920px wide, so the browser scales it (pinch-zoom works). Inside frames (e.g. the Claude
  artifact viewer), small screens switch to transform scaling instead of CSS zoom, which iPhone
  Safari was enlarging text under.
- New `scale.js`, loaded first on every page, handles all page scaling.

## v1.0.1 — 2026-12-05
- Stop iPhone Safari from auto-enlarging text (`text-size-adjust: 100%`).

## v1.0.0 — 2026-12-05
- First release: home page, Ask AI results page (refine bar, map, payment plans, investor guide,
  home side panel) and project detail page with Register interest.
