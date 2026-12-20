# Project Status — A New Year’s Letter for manar

Live URL (GitHub Pages): `https://7xyo.github.io/dusk-garden-4f72/`
Repository: `7xyo/dusk-garden-4f72` (branch: `main`)

## Done

- **7-Chapter Story (`letter.js` + `letter.txt`)**:
  - Restored the confident, playful, romantic 6-chapter dialogue (no apologies, no giver name, no English pet names, no photos).
  - Kept the brother joke (`No, I’m not your brother.`), admiration traits linked to blooming lilies, final university year & exams, future home/marriage/travel, and the eternal garden bouquet.
  - Added **Chapter 7 (`real`)** after the bouquet: dark hush screen, gentle audio fade-out, ending with `Now look at me, manar.`
  - Synced the private transcript to `letter.txt` (excluded via `.gitignore`).
- **Original Illustrated Artwork (`art/`)**:
  - Cover & lake: `portrait.webp`, `square.webp`, `garden.webp`, `dusk-*.webp`, `night-*.webp`, `bough-*.webp`, `grass-*.webp`, `pocket.webp`, `flap.webp`, `wax.webp`.
  - Chapter 2 (`spring`): `spring-portrait.webp`, `spring-square.webp`, `spring-garden.webp`.
  - Chapter 4 (`study`): `study-portrait.webp`, `study-square.webp`, `study-garden.webp`.
  - Chapter 5 (`home`): `home-portrait.webp`, `home-square.webp`, `home-garden.webp`.
- **Interactive Motion & 3D Bouquet**:
  - `lily.js` + `bouquet.js`: shared perspective/depth-buffer 3D lily renderer with curled petals, veins, dew, shadows, and interactive parallax.
  - `garden.js`: world transitions (butterflies, petal wind, rain ripple, paper plane, shooting star, hush fade), rain overlay in `study`, fireflies, and fireworks.
  - `lake.js`: WebGL water reflection shader with Canvas2D fallback.
  - `music.js`: drop-in `song.mp3` support (fades down in Chapter 7, resets on replay).
- **Typography**:
  - Local WOFF2 subsets in `fonts/`: `ephesis.woff2` (script) and `crimsonpro.woff2` (italic serif).
- **Visual Verification**:
  - Verified `390x844` reduced-motion walkthrough through all 7 chapters and visually inspected screenshots (`garden`, `spring`, `lake`, `study`, `home`, `stars`, `real`).

## Done (continued)

- **Animated verification (2026-12-20)**: Full WebGL walkthroughs passed on `390x844`, `1280x800`, and `390x844` with a test `song.mp3` — all 7 worlds, full dialogue match against `letter.txt`, bouquet gathering, audio fade in Chapter 7, and replay.
- **Published**: commit `16752f0` pushed to `origin main` (via HTTPS credential helper after SSH timeouts); GitHub Pages status `built`; live HTML references the new `spring`/`study`/`home` assets; `letter.txt` correctly returns 404 (gitignored).
- **Cleanup**: temporary harness in `/tmp/gift-seven` removed; `seven-audio` preview server stopped. `AGENTS.md` and `PROGRESS.md` remain untracked by design (local docs only).

## To Do

1. **Add real song (optional / when provided)**: place the chosen track at `song.mp3` beside `index.html` and push it to update the live site.
2. **Git identity (optional)**: set a local `git config user.name/email` so future commits do not need the no-reply fallback.
