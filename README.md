# news-map-kit

Code-only toolkit for **vertical (9:16) geopolitics news videos** rendered with [Remotion](https://www.remotion.dev): a satellite globe with flight camera, countries filled with their own flags, attacker / ally colouring, word-synced captions, headline cards and simple flat map animations.

It is the engine behind a small TikTok / Facebook news channel. This repository contains **only original code**: no news footage, voices, photos, music or sound effects.

## What is inside

| Path | What |
|---|---|
| `src/lib/` | orthographic projection, camera keyframes, easing, word timing helpers |
| `src/lab/Look1217.tsx` | pixel-shaded satellite globe (base + regional detail texture), thin country borders |
| `src/v2/Treatments.tsx` | flag stickers clipped to countries, attacker (red) / ally (blue) fills, pins, round flags, map portraits, travel streaks, dashed links |
| `src/lab/WarKit.tsx` | missiles and drones with blasts, front zones, tanks, warships, tankers, soldier columns, submarines |
| `src/lab/Anim1219.tsx`, `Anim1221.tsx`, `Anim1222.tsx` | flat symbol animations: launch button, range circle, icon badges, hacked / blackout flags, US state fills, flipping calendar, lights going out, "TOP SECRET" passes, torn flag, quake rings, comment + FOLLOW end screen |
| `src/components/` | captions (word by word), headline + media cards, overlays, fonts |
| `src/episodes/` | example episode data (scripts and word timings of our own narration) |
| `tools/` | Python / PowerShell helpers: forced alignment (faster-whisper), clip search / cut, stills contact sheets |

## Setup

```bash
npm install          # also copies country flags (flag-icons) into public/flags
npm run studio       # live preview
npx tsc --noEmit     # typecheck
```

### Assets you must add yourself (not in the repo)

- `public/earth-1217.jpg` (8192×4096 equirectangular) and `public/earth-detail-1217.jpg` (lon 10–65 E, lat 22–62 N at 100 px/deg). NASA Blue Marble (public domain) works.
- Your own narration (`public/voice/<id>/*.mp3`), footage you have the rights to (`public/media/clips/`), photos and sound effects.

The example episodes in `src/episodes` and `src/lab/Ep*.tsx` reference such files by path; they will render without them only as maps and cards.

## Licence

Code: MIT (see `LICENSE`). Remotion itself has its own licence (free for individuals and small teams; see remotion.dev/license). Country shapes: world-atlas / us-atlas (Natural Earth, public domain). Flags: flag-icons (MIT).
