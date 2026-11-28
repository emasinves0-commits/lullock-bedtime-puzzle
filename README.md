# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/emasinves0-commits/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/emasinves0-commits/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One slow rotating puzzle that dims and quiets as you play, and ends on a short breathing cue. No score, no timer, no fail state, no fast action — a calm wind-down for an adult who plays to switch off.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome. No install, no network — every asset is a file under `game/` or generated in code.

```sh
node serve.ts
# then open http://localhost:8080
```

## How a session goes

1. **Turn the night ring** — drag with mouse or touch, or use the arrow keys. The ring turns slowly, never faster than a gentle pace.
2. **Settle the fireflies** — eight fireflies ride the ring; bring each one onto its moon slot. Each settles with a soft chime, the scene dims a little, and the ambient sound quiets a little.
3. **Breathe** — when all eight are home, a soft circle swells and eases for four slow breaths ("Breathe in… …and out"), then the night says good night.

Press `M` to mute. Click or press Space to begin, and again to play another night.

## Files

- `game/index.html` — the page; `game/src/main.js` boots the loop.
- `game/src/config.js` — tuning (speeds, dimming, breath timing, palette).
- `game/src/puzzle.js` — the ring, the fireflies, settling, and the falling light.
- `game/src/sound.js` — the WebAudio pad and chimes, made in code.
- `game/src/breath.js` — the closing breathing cue.
- `game/src/input.js` — drag and keyboard input.
- `game/src/render.js` — the night sky, drawn fresh every frame.
- `game/src/shots.js` — deterministic staging for the screenshots (`?shot=start|play|end`).
- `game/src/random.js` — the seeded night (same seed, same stars and fireflies).
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `screenshots/` — real renders of the game's own code in a browser.
