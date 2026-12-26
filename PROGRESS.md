# Project Status — A New Year’s Letter for manar

Live URL (GitHub Pages): `https://7xyo.github.io/dusk-garden-4f72/`
Repository: `7xyo/dusk-garden-4f72` (branch: `main`)

## Done

- **7-Chapter Story (`letter.js` + `letter.txt`)**:
  - Confident, playful, romantic 7-chapter dialogue (no apologies, no giver name, no English pet names, no photos).
  - Synced to `letter.txt` (gitignored).
- **Original Illustrated Artwork (`art/`)**:
  - Cover & lake: `portrait.webp`, `square.webp`, `garden.webp`, `dusk-*.webp`, `night-*.webp`, `bough-*.webp`, `grass-*.webp`, `pocket.webp`, `flap.webp`, `wax.webp`.
  - Chapters: `spring-*.webp`, `study-*.webp`, `home-*.webp`.
- **Interactive Motion & Transitions**:
  - `f4e4079`: overlapping world crossfades & spring text halo (pushed to `origin/main`).
  - `5d656eb` (local commit): restored `.vista` `opacity: 1` for Chapter 6 (`stars`), dark text halo behind stars lettering, tighter line release.
  - Uncommitted edits (prior turn): fixed `#bough`/`#grass` hide/restore around `home`/`stars`, removed duplicate CSS rule, added `Tap to open` hint, added living `study` effects (curling coffee steam on both cups, breathing lamp glow + dust motes, window-clipped rain + sliding droplets, lily vase shimmer), stopped auto-focusing `#replay` and delayed `#replay` `4.5s` on ending.
- **Phase 6 — Printable Bouquet QR Card (2026-12-24)**:
  - Generated ISO/IEC 18004 **Version 5-H** (37×37 modules, ~30% error correction, mask 2) QR code encoding `https://7xyo.github.io/dusk-garden-4f72/` into gitignored `print/`: `qr-only.png` (720×720, 300 DPI), `qr-card.svg` (60×90 mm vector with embedded `Ephesis` WOFF2), and `qr-card.png` (709×1063, 300 DPI ready-to-print parchment card with antique-gold frame, *Lilium* emblem, `For manar`, `SCAN ME`, zero giver name).
  - Verified BCH(15,5) format string, 4/4 Reed-Solomon syndromes, independent pixel-back-read decode from `qr-only.png`, exact pixel matrix & white quiet zone match inside `qr-card.png`, and confirmed `print/` is ignored by `.gitignore`.
- **Phase 5 — Living Cottage (`home`) & `study` Static Steam Cleanup (2026-12-24)**:
  - Cleaned faint baked-in static steam wisps from `art/study-garden.webp`, `art/study-square.webp`, and `art/study-portrait.webp` using split glass/wood local background reconstruction + dark coffee ellipse cleanup (verified side-by-side before saving; originals backed up in scratch).
  - Visually verified `home` cottage mockups (`chimney`, `moon`, all 6 `windows`/doorway, `gardenY` fireflies) and switched chimney smoke to soft normal-alpha blending so wisps read gently against the warm sunset sky.
  - Added `spring` water glints and smooth `studyAlpha` / `homeAlpha` / `springAlpha` crossfades in `garden.js`.
- **Phase 4 — Shared Wind & Realistic Physics Engine (2026-12-23)**:
  - Added `physics.js` (`Physics.Spring` damped harmonic oscillator with substep stability, traveling left→right `windAt()` gust field, decaying radial `pointerGust()` impulses, `drag`, `smoothstep`, `stepStickSlip`).
  - Wired `physics.js` in `index.html` before `music.js`/`garden.js`.
  - Upgraded `lily.js` with `setMood(nightMix)` moonlight tint/rim shading and silhouette edge alpha-feathering.
  - Upgraded `bouquet.js` to **never freeze after 14.5s**, added per-stem 2-DOF damped head sway, elastic stem lag, per-leaf oscillation, spring-driven cherry sprigs, 4-node fluttering silk ribbon tails, moonlight aura halo, 18 wind-driven golden pollen motes, slightly fuller pink+white *Lilium* arrangement, `setVisible()` pause/resume, and `nudge()` pointer impulses.
  - Upgraded `garden.js` with spring-damped `bough`/`grass`, 22 physics-driven falling petals (drag/lift/flutter/gusts), wingbeat-coupled butterfly flight with gentle pointer avoidance, tangent-aligned paper plane glide, wind-slanted rain + stick-slip glass drops, draft-coupled coffee steam, ballistic fireworks (gravity + air drag + wind), and pointer gusts.
  - Upgraded `letter.js` with spring-damped envelope pointer parallax and clean fade-out of cover CSS petals upon entering the garden.
- **Phase 3 — Typography Unification (2026-12-23)**:
  - Applied strict 2-font grammar across `letter.js` (`moments[]`) and `style.css`: `Crimson Pro` italic for narration, facts, and parallel lists (added optional `sub` serif line for witty asides on `stubborn`, `sweet`, `trips`); `Ephesis` cursive restricted to **11** intentional emotional anchors (`Good.`, `Nice try, manar.`, `I’m proud of you.`, `you’ve got me.`, `Our little home.`, `Especially when you’re my wife.`, `manar,`, `Happy New Year, manar.`, `I love you, forever.`, `Wait…`, `Now look at me, manar.`).
  - Replaced scattered per-line script sizes with `--script-accent`, `--script-hero`, and `--script-name` tokens in `:root`; kept `Georgia` uppercase micro-labels unchanged per user preference.
  - Verified exact 47-line sync with `letter.txt` and zero forbidden terms.
- **Phase 2 — Project Icon & Web Manifest (2026-12-23)**:
  - Created `icon.svg` (scalloped burgundy wax seal, double gold ring, pink & white *Lilium* blossom on warm blush gradient), `apple-touch-icon.png` (180×180 full-bleed, 35 KB), `icon-192.png` (39 KB), `icon-512.png` (127 KB), `favicon.ico` (16/32/48, 8.6 KB), and `site.webmanifest`.
  - Linked all icons & manifest in `index.html`.
- **Phase 1 — Audio Slots & Docs Sync (2026-12-23)**:
  - Switched `#song` → `start_song.m4a` / `start_song.mp3` and `#song2` → `final_song.m4a` / `final_song.mp3` in `index.html`.
  - Updated `music.js` to listen to `<source>` `error` / `abort` / `emptied` events so missing audio hides `#music` cleanly.
  - Added `/print/` to `.gitignore`.
  - Rewrote `AGENTS.md` and `PROGRESS.md` (removed stale `song.mp3` / untracked notes; added mandatory update-after-every-edit rule). Note: `AGENTS.md` and `PROGRESS.md` are tracked in git as of `f4e4079`.

- **Phase 7 — Full Automated Verification & Walkthrough (2026-12-24)**:
  - `node --check` passed on all 7 JS modules (`physics.js`, `music.js`, `lake.js`, `garden.js`, `lily.js`, `bouquet.js`, `letter.js`).
  - Dialogue sync verified: all **47 lines** match `letter.txt` with **11** `Ephesis` anchors and **0** forbidden terms (`Mohammed`, apologies, English pet names, money/cost).
  - `physics.js` 10,000-frame stability stress test passed (`maxAbs=19.09`, zero `NaN`/`Infinity`, continuous wind motion, stick-slip droplets bounded).
  - `music.js` staged dual-track suite passed on both desktop writable `volume` and simulated iOS `GainNode` (zero-audio mode, quiet hush to `0.14`, synchronous `primeFinaleSong`, crossfade to `final_song`, replay reset, missing `final_song` fallback).
  - `http.server` smoke test returned `200 OK` across all **25** HTML/CSS/JS/manifest/icon/font/art assets.
  - Visual previews copied & embedded in `walkthrough.md` (icon, before/after `study` steam cleanup, before/after moonlit *Lilium* bouquet, `home` cottage mockup, printable `qr-card.png`).
  - Minor final polish: softened `drawPollen` mote size/opacity in `bouquet.js` (`node --check` re-passed).

## Phase 8 — Black Under the Message Fix (2026-12-25)

- **Root cause**: `:root { background }` does not paint the viewport; `body` computed to `rgba(0,0,0,0)`. When `art/portrait.webp` (804 KB) / `art/garden.webp` (1.4 MB) hadn't decoded yet — or failed on a slow phone — the browser's black canvas showed through behind the envelope and the note. The envelope also had no fallback while `pocket`/`flap`/`wax` were pending.
- **Fix** (`style.css` only): added `html { background: #ffdfbb }` + `body { background: #ffdfbb }`, and gave `.envelope` a paper-gradient fallback (same palette as `article`) so the sealed card reads before its art decodes.
- **Verified in WebKit (390×844, http://127.0.0.1:8080)**: invitation, note, and Chapter 1 render correctly with art loaded; with every `art/*.webp` forced to 404 the page now shows peach + paper fallback instead of black, and tap-through still reaches `story`/`garden`. Reduced-motion shim path also clean. No JS changes.
- **Verified in real Chrome** (headless shell 160.0.8195.19, 390×844, mobile emulation, puppeteer-core): normal run and all-`art/*.webp`-aborted run both reach `story`/`garden` with "Good. Because I wasn't finished yet." All 6 screenshots pixel-checked at **0.00% black**; no-art initial shows peach + paper envelope fallback. The only console errors are the expected missing `start_song.*` 404s.

## Phase 9 — Audio Tracks Wired (2026-12-26)

- Renamed local `Say_Yes_To Heaven.m4a` → `start_song.m4a` (AAC, 3:29) and dropped in `final_song.mp3` (192 kbps MP3) beside `index.html`. `index.html` already expected these exact names (`start_song.m4a` tried first, then `.mp3`; `final_song.m4a` then `.mp3`), so no code changes were needed.
- Verified in real Chrome (headless shell 160, 390×844, `http://127.0.0.1:8080/`): `#song` plays `start_song.m4a` from the envelope tap, hushed to `volume: 0.14` on entering `world: 'real'`; `final_song.mp3` returns 200 and loads via the `.m4a`→`.mp3` fallback. No JS errors.
- User confirmed both tracks are redistributable, so both are committed (overriding the earlier keep-audio-local note).

## Phase 10 — iOS Verification + QR Refresh (2026-12-26)

- **iOS check (WebKit, 390×844, iPhone 17.5 UA)**: full tap-through of all 7 chapters (`garden` → `spring` → `lake` → `study` → `home` → `stars` → `real` → `ending`), then replay reset. WebGL2, `AudioContext`, `canPlayType('audio/mp4')`/`('audio/mpeg')` all OK; `#song` starts on the envelope tap; at `ending` `#song2` plays `final_song.mp3` (`readyState` 4) and `#replay` reveals after the 4.5s pause. The ghost text behind the final line is intentional canvas ink (`garden.js` `scatterInk`), not a DOM leak — `#words` holds one child throughout.
- **Live-site Chrome check**: `https://7xyo.github.io/dusk-garden-4f72/` serves `start_song.m4a` (206, `readyState` 4, `currentTime` advancing) and `final_song.mp3` (200).
- **Known gap**: the read-only-`volume` → Web Audio `GainNode` fallback (`music.js:6-8, 39-47`) is code-reviewed only — headless WebKit reports writable `volume`, so the fallback path was not exercised at runtime. Real iPhone Safari hardware test still recommended.
- **QR**: `print/qr-only.png` regenerated (880×880, error level H) and `print/qr-card.png` restored from `print/qr-card.svg` (300 DPI, 60×90 mm). Both machine-decoded with OpenCV to `https://7xyo.github.io/dusk-garden-4f72/`. `print/` remains gitignored.

## Remaining Manual Steps

1. **Drop chosen audio files** beside `index.html`: `start_song.m4a` (or `.mp3`) and `final_song.m4a` (or `.mp3`). *(Keep copyrighted tracks out of public git commits.)*
2. **Real-device browser test**: serve locally and verify on desktop + phone (iPhone Safari if applicable) — tab/home-screen icon, `Tap to open`, all 7 chapters, cleaned `study` steam + live motion, `home` chimney smoke/window glow/fireflies, continuous moonlit *Lilium* sway past 15s, quiet `Now look at me, manar.` ending + `4.5s` delayed `#replay`.
3. **Print & camera-test QR card**: open `print/qr-card.svg` (exact `Ephesis` font) or `print/qr-card.png` (300 DPI, 60×90 mm), print on matte ivory cardstock, and scan with a phone camera to confirm it opens `https://7xyo.github.io/dusk-garden-4f72/` before tucking it into the pink/white *Lilium* bouquet.
4. **Commit & push approved code changes** to `origin main` (excluding `Say_Yes_To Heaven.m4a`, `letter.txt`, `print/`, and the untracked `implementation_plan.md` if not wanted).

## Notes

- Existing local file `Say_Yes_To Heaven.m4a` was left untouched on disk (untracked); rename or drop chosen tracks as `start_song.m4a`/`start_song.mp3` and `final_song.m4a`/`final_song.mp3` when ready. Do not commit copyrighted audio to the public repo.
- GitHub Pages is still serving `f4e4079` until approved changes are committed and pushed.
