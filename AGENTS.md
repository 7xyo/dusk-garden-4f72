# AGENTS.md — Repository Guide

## Overview

Static, zero-build romantic interactive website (`index.html`, `style.css`, vanilla JS, vendored `vendor/gsap.min.js`) published via GitHub Pages from `main`.

## Mandatory Maintenance Rule

- **After every completed edit/phase**, update **`PROGRESS.md`** immediately (and update **`AGENTS.md`** whenever architecture, files, conventions, or verification steps change).

## Creative & Content Rules (Do Not Break)

- **Tone**: confident, playful, openly romantic. **No** apologies, guilt-tripping, or insecure framing. No mention of money or cost inside the site.
- **Name**: use `manar` (lowercase). **Do not** add English pet names (`baby`, `sweetheart`, `sweetie`, `my love`, `manoo`).
- **Anonymity**: do **not** mention or sign the giver’s name (`Mohammed`).
- **Media**: illustrated art only — **no** real photos.
- **Dialogue**: keep `letter.js` (`moments[]`) and `letter.txt` in exact sync. `letter.txt` is gitignored and must not be committed.
- **Typography**: strict 2-font story grammar — `Crimson Pro` italic for narration/facts/parallel lists, `Ephesis` cursive strictly for short emotional anchors/punchlines (consistent scale tokens in `:root`). Micro-labels (`header p`, `.hint`) use `Georgia` uppercase as already designed.
- **Pacing**: tap-to-advance only. Never auto-advance text on a timer or audio cue.
- **Ending**: rest peacefully on `Now look at me, manar.` — never auto-restart or auto-focus `#replay`; reveal `#replay` quietly after a short pause (`4.5s`, or immediately under `prefers-reduced-motion`).
- **Audio**: optional drop-in `start_song.m4a` / `start_song.mp3` (Chapters 1–6, hushed to `0.14` on entering `world: 'real'`) and `final_song.m4a` / `final_song.mp3` (primed synchronously on tapping `look` for iOS Safari, crossfaded in when the final line finishes). Must work cleanly with zero audio files, support iOS Safari read-only `volume` via Web Audio `GainNode`, and reset cleanly on replay. Never commit copyrighted commercial audio to a public repo.
- **Print assets**: local printable QR cards live in `print/` (gitignored via `.gitignore`). No generator scripts belong in the repo.

## File Map

- `index.html` — scene markup, icons/manifest links, script tags, SVG ink-trail template, `#song` (`start_song.*`) & `#song2` (`final_song.*`).
- `icon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest` — romantic wax-seal + pink/white *Lilium* favicon, iOS touch icon, and web manifest.
- `style.css` — layout, typography tokens, per-world text contrast rules, `Tap to open` hint, delayed quiet `#replay`, responsive breakpoints.
- `physics.js` — shared wind field (`windAt`), damped spring-damper solver (`Spring`), pointer gust impulses, drag/buoyancy/stick-slip helpers.
- `letter.js` — `moments[]` sequence (7 chapters: `garden`, `spring`, `lake`, `study`, `home`, `stars`, `real`), word-by-word reveal, envelope opening, finale pause, replay.
- `garden.js` — world transitions, shared-wind foliage, physics petals, butterflies, paper plane, living `study` effects (rain, stick-slip glass drops, lamp glow/motes, curling coffee steam, lily vase shimmer), living `home` effects (chimney smoke, flickering windows, moon halo, fireflies), `spring` water shimmer, ballistic fireworks, hush fade.
- `lake.js` — WebGL water shader with Canvas2D fallback.
- `lily.js` & `bouquet.js` — shared depth-buffered 3D *Lilium* renderer and staggered bouquet gathering with continuous wind physics.
- `music.js` — dual-track playback toggle, `startSong()`, `quietSong()`, `primeFinaleSong()`, `startFinaleSong()`, `restoreSong()`, iOS `GainNode` fallback.
- `art/` — procedural WebP assets (`portrait`, `square`, `garden` variants). No generator scripts belong in the repo.
- `fonts/` — licensed local subsets (`ephesis.woff2`, `crimsonpro.woff2`, and `*-OFL.txt`).
- `vendor/gsap.min.js` — vendored GSAP 3.13.0 runtime.

## Verification Checklist

1. Serve locally (e.g. `python3 -m http.server 8080`).
2. Run `node --check` on every JS file.
3. Confirm every line in `letter.js` matches `letter.txt` with zero forbidden terms (`Mohammed`, apologies, English pet names).
4. Run Node tests for `music.js` (desktop + simulated iOS `GainNode` + missing files + replay) and `physics.js` stability (Phase 4).
5. Test all 7 worlds (`garden` → `spring` → `lake` → `study` → `home` → `stars` → `real`), icons/favicon, 3D *Lilium* bouquet motion, and replay on mobile (`390x844`) and desktop (`1280x800`).
6. Confirm printable QR card decodes accurately to `https://7xyo.github.io/dusk-garden-4f72/`.
7. After pushing approved code changes to `origin main`, wait for GitHub Pages and smoke-test `https://7xyo.github.io/dusk-garden-4f72/`.
