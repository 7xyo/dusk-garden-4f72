# AGENTS.md — Repository Guide

## Overview

Static, zero-build romantic interactive website (`index.html`, `style.css`, vanilla JS, vendored `vendor/gsap.min.js`) published via GitHub Pages from `main`.

## Creative & Content Rules (Do Not Break)

- **Tone**: confident, playful, openly romantic. **No** apologies, guilt-tripping, or insecure framing.
- **Name**: use `manar` (lowercase). **Do not** add English pet names (`baby`, `sweetheart`, `sweetie`, `my love`, `manoo`).
- **Anonymity**: do **not** mention or sign the giver’s name (`Mohammed`).
- **Media**: illustrated art only — **no** real photos.
- **Dialogue**: keep `letter.js` (`moments[]`) and `letter.txt` in exact sync. `letter.txt` is gitignored and must not be committed.
- **Pacing**: tap-to-advance only. Never auto-advance text on a timer or audio cue.
- **Audio**: optional drop-in `song.mp3` beside `index.html`. The site must work cleanly without it, fade down gently in Chapter 7 (`world: 'real'`), and reset volume on replay.

## File Map

- `index.html` — scene markup, preload/script tags, SVG ink-trail template, `<audio id="song" src="song.mp3">`.
- `style.css` — layout, typography (`Ephesis`, `Crimson Pro`), per-world text contrast rules, responsive breakpoints.
- `letter.js` — `moments[]` sequence (7 chapters: `garden`, `spring`, `lake`, `study`, `home`, `stars`, `real`), word-by-word reveal, envelope opening, replay.
- `garden.js` — world transitions, parallax, rain (`study`), butterflies (`spring`/`lake`), paper-petal scatter, fireworks (`stars`), hush fade (`real`).
- `lake.js` — WebGL water shader with Canvas2D fallback.
- `lily.js` & `bouquet.js` — shared depth-buffered 3D lily renderer and staggered bouquet gathering animation.
- `music.js` — playback toggle, `quietSong()` / `restoreSong()` helpers.
- `art/` — procedural WebP assets (`portrait`, `square`, `garden` variants). No generator scripts belong in the repo.
- `fonts/` — licensed local subsets (`ephesis.woff2`, `crimsonpro.woff2`, and `*-OFL.txt`).
- `vendor/gsap.min.js` — vendored GSAP 3.13.0 runtime.

## Verification Checklist

1. Serve locally (e.g. `python3 -m http.server 8080`).
2. Confirm every line in `letter.js` matches `letter.txt` with no forbidden terms (`Mohammed`, apologies, English pet names).
3. Test all 7 worlds (`garden` → `spring` → `lake` → `study` → `home` → `stars` → `real`), 3D bouquet gathering, and replay on mobile (`390x844`) and desktop (`1280x800`).
4. Check `song.mp3` play/pause, Chapter 7 fade-out, and clean behavior when `song.mp3` is missing.
5. After pushing to `origin main`, wait for GitHub Pages and smoke-test `https://7xyo.github.io/dusk-garden-4f72/`.
