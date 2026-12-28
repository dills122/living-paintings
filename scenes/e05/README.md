# The Last Sleeve

**E05 · Domestic Intimism · Building/interior · Native Canvas 2D**

A view from the windowsill of the attic sewing room at 6 Wren Passage, an invented address. Follow the pearl. It starts on the child's last cuff, passes under the needle and stays in the lower-right point of the quilt star.

## Visit the room

Keep the folder at `scenes/e05/` in the supplied studio. From the studio root with Node 22.23.3 and npm 10.9.9, use the studio's installed modules or run `npm ci` with its existing lockfile on a fresh copy. Start the local server with

```sh
npm run preview -- e05
```

Open the printed **Live** address. The piece needs no input. The other three addresses use the studio's private `?at=` query with exact UTC world instants. A fixed instant has already passed through the clock. Never multiply it again. Stop the preview with Ctrl-C.

The seed is `wren-passage/pearl-6`. The UTC epoch is `2026-12-28T01:30:00Z`. At a constant **720×**, one real second gives 12 world minutes and one real day gives 720 world days. The host includes time away. The world uses fixed days and an imagined attic light cycle.

| World instant | Anonymous still | What to look for |
|---|---|---|
| 2026-12-30T17:15:00Z | [Before](evidence/before.png) | Both remnants have gone into the binding. A red pin marks the gap and the last sleeve hangs on the chair. |
| 2026-12-30T19:25:00Z | [During](evidence/during.png) | The empty armhole is visible. The checked cuff and pearl are under the work light. |
| 2026-12-31T09:20:00Z | [After](evidence/after.png) | The machine is idle. The missing diamond now contains the blue check, cuff edge and pearl. |

These three 1280 × 800 PNGs are fixed canvas exports in Chromium at DPR 1. The [original composition study](evidence/first.png) is preserved separately. It predates the moving light, stitched binding and history.

## What continues

Every evening from 17:40 to 22:10 UTC the machine runs in bursts, pausing to turn the work. A single shaft angle drives the wheel and needle. On the third evening the seam is unpicked at 18:28 and the blue point is fitted at 20:45. Those two events happen once. Later visits show the repair even while the next block is being made.

A new border star advances the strip over the left fold. Its thread matches the spindle, and the previous colour appears beside the scissors. The ledger stores the four exposed blocks, the old repair, thread and remnant facts, a count and the work in progress. Older blocks pass out of view. No browser storage or playback log is needed. Cold seeks replay the engine's compact daily rules from the epoch, so cost still grows with elapsed days.

Away from the wheel, the bough and free curtain edge catch the same breeze. Their light moves across the plaster, cotton and enamel. Reduced motion holds the wheel, needle, moving cloth and foliage still, suppresses the drifting lint and retains the clock, changes in light and completed stitches.

## Motion study

[Thirty seconds in the attic](evidence/motion.webm) · Silent VP9 WebM · 1280 × 800 · 24 fps

The recording covers `2026-12-30T16:54:00Z` through `2026-12-30T22:54:00Z` exclusive. The opening instant corresponds to the host clock at `2026-12-28T01:35:17Z` under the epoch and 720× speed. The final frame begins at 22:53:30 UTC.

The capture used headless Chromium 159.0.8154.6, the studio's esbuild and the unmodified `buildWorld`, `mount`, `resize` and `draw(frame)` functions. A single cursor supplied 720 consecutive world snapshots, one every 30,000 simulated milliseconds. Each canvas was given its corresponding 24 fps timestamp and sent directly to the WebCodecs VP9 encoder. Only the video track was written.

The recording began on the host at `2026-12-28T02:29:11.516Z`. The last frame was submitted at `02:29:36.389Z`. These are processing times. Playback follows the world clock above. Frame 42 and frame 302 exactly matched the before and during PNGs before compression. Playback was checked at frames 0, 42, 302, 492 and 719. The WebM is lossy. Use the PNGs for still comparisons.

## Repeat the checks

Run from the studio root.

```sh
npm run replay -- e05
node --test scenes/e05/trace.test.js
```

The shared test passed its direct-seek, stepped and rewind comparisons. All four entry tests passed. They check the exact sleeve and pearl transfers, the next ten evenings, replay through a live and next-day visit, and a cold visit thirty real days after jam close. The tests leave the engine's step guard in place.

| Cold read on the test host | World instant | Time | Serialized state |
|---|---|---:|---:|
| Live at 2026-12-28T02:25:19.237Z | 2027-01-24T17:20:50.640Z | 0.29 ms | 482 bytes |
| One real day later | 2029-01-13T17:20:50.640Z | 7.89 ms | 479 bytes |
| Thirty real days after 04:33 UTC jam close | 2086-05-18T13:30:00Z | 122.82 ms | 481 bytes |

These are individual Node measurements including world construction and the seek, excluding rendering. At the distant instant, 21,691 stars had been made. The pearl remained in place and four border blocks were visible. Dates beyond this check are untested.

### Optional browser checks

The studio and scene do not require Playwright for playback. For the browser checks, make Playwright 1.65.1 and the corresponding browser binaries available to Node, for example through a separate tooling installation on `NODE_PATH`. The check uses the studio's esbuild, serves the test page in memory and runs one headless browser at a time.

```sh
node scenes/e05/browser-check.cjs chromium
node scenes/e05/browser-check.cjs webkit
node scenes/e05/browser-check.cjs firefox
node scenes/e05/capture-check.cjs
```

The clip test uses Chromium and checks the two source canvases, duration, dimensions and five decoded samples. The exact source PNG checks are specific to the reference Chromium build. To recreate the silent clip in a separate working copy without an existing `evidence/motion.webm`, run `node scenes/e05/capture-check.cjs --encode`. This uses the same WebCodecs and WebM writer as the original capture. It refuses to overwrite existing evidence.

On an Apple M1 Max with 10 CPU cores and 64 GB of memory, macOS 26.6.2, the live studio preview averaged **24.00 fps** across 2,233 draw starts in 93 seconds in Chromium. Its 95th-percentile interval was 50.6 ms and its longest interval was 51.9 ms. A fresh browser at the observed live instant `2027-01-19T00:03:02.160Z` returned the same PNG bytes. The following shorter checks used the studio preview function with timing around the scene callbacks.

| Headless browser | Full fps / p95 ms | Reduced fps / p95 ms | Portrait fps / p95 ms | First paint ms | Resize to portrait / back ms |
|---|---:|---:|---:|---:|---:|
| Chromium 159.0.8154.6 | 24.00 / 50.8 | 24.00 / 50.6 | 24.00 / 50.5 | 730 | 701 / 578 |
| WebKit 27.2 | 24.00 / 51 | 24.00 / 51 | 23.91 / 51 | 1,206 | 1,504 / 2,266 |
| Firefox 159.0 | 7.51 / 315 | 7.65 / 262 | 8.82 / 594 | 4,669 | 4,117 / 3,527 |

Full and reduced runs used a 1280 × 800 viewport at DPR 1 for four seconds each. Portrait used a 390 × 844 viewport for 2.2 seconds. Rates count draw starts at the studio boundary. Actual display presentations were not measured. The host keeps scheduling frames in reduced motion. The first paint includes building the room and its paint texture. A change of aspect ratio rebuilds that plate synchronously and can pause the picture. The machine was shared. In a separate three-second Firefox recheck, first paint was 731 ms and full motion ran at 24.06 fps with a 50 ms p95. The slow run remains a limitation.

All three browsers passed the simulated visibility and pagehide checks. A 1.25-second hidden wait produced zero draws, followed by one immediate draw with the elapsed wall time included. Resume draws took 0.6 ms in Chromium, below timer resolution in WebKit and 68 ms in Firefox. Each teardown callback ran once, measured below timer resolution and left zero further draws after a resize and a 380 ms wait. The simulation exercised the host listeners. Actual OS suspension, browser background throttling and physical phones were not tested.

All three fixed views repeated identically on reload within each tested browser. Chromium matched the supplied PNG bytes. Firefox and WebKit produced different PNG bytes. Pixel-identical rasterization across browser engines is not assumed. There is no WebGL or WebGPU path or alternate renderer. The scene requires Canvas 2D and Path2D.

## Credits and materials

Original composition, shapes, textile patterns, machine ornament, pigments, brushwork and motion were generated in the scene's JavaScript. The visual study was Henri Le Sidaner's *La Table dans la verdure*, image 17 in the private kit. The short broken marks and the gingham across folds informed the painting. No reproduction, downloaded artwork, font or music ships with it.

The studio supplies Living Timeline **v0.3.0-alpha.1** at revision `4fefaab7ac5540abfa32bb02c809afe24290fb9c` by Dylan Steele (dills122). The original [MIT license](../../engine/LICENSE) stays with the shared engine. No changes to the release, studio or dependency lockfile are required.

