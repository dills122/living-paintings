# Where the Lapwing Rose

**Living Paintings · Edition 01 · E09**  
Tonalism, painted in native Canvas 2D.

From the low stone stile, follow the blade through the gold grass. When the lapwing lifts, the mower checks the swing. After the mower has gone, the cut curves all the way round a small green island. The bird settles in it again.

## Run in the Edition 01 studio

Run from the supplied repository root with Node 22.23.3 and npm 10.9.9. The kit already has its dependencies. A clean checkout needs `npm ci` first. Keep the entry in `scenes/e09/`.

```sh
npm run preview -- e09
npm run replay -- e09
node --test scenes/e09/trace.test.js
```

Use **Live** for unattended viewing or one of the three private review URLs. The `?at=` parameter takes a UTC world instant, for example `?at=2026-12-28T07:36:00Z`. Stop the preview with Ctrl+C.

## Looking twice

| First day, UTC | What to look for | Evidence |
| --- | --- | --- |
| 2026-12-28T06:06:00Z | The lapwing in a continuous stand of hay | [Before](evidence/before.png) |
| 2026-12-28T07:36:00Z | Lifted wings above the hesitation in the stroke | [During](evidence/during.png) |
| 2026-12-28T10:18:00Z | The lapwing back inside a complete crescent of stubble | [After](evidence/after.png) |

All three stills show the same 1280 × 800 view and seed. The [original composition study](evidence/first.png) and its [thumbnail](evidence/thumbnail.png) predate the live simulation and are preserved separately.

The clock starts at `2026-12-28T01:30:00Z`, with seed `merecombe-hay-17` and a constant **240×** speed. Six real minutes make one world day, including time away. The studio handles the clock and frame scheduling.

- The mower arrives at 06:10. The lapwing rises at 07:28. At 07:32, the timeline records where and when the mower turned aside. The blade rests until 07:44.
- At 09:46 the pass becomes a completed cut. At the next two dawns the same island remains, even as the blade takes a wider route.
- On the fourth morning the chicks leave cover. Over the last two days the stand recovers, then the next crop begins with a new seeded nest position. This invented five-day growing cycle compresses the seasons into a half-hour visit. Each crop retains at most three completed cuts.

## Motion evidence

[Silent 30-second WebM](evidence/motion.webm) · 1280 × 800 · VP9 · 24 fps · 720 frames.

The clip starts at world time **2026-12-28T07:18:00Z** and ends just before **09:18:00Z** on the same date. The last sampled frame is 09:17:50Z. At 240× each frame advances ten world seconds. The bird rises 2.5 seconds into the clip. Frame 108, counting from zero, corresponds to the middle review still.

In one private preview tab, `capture.cjs` supplies the wall time for each frame and triggers the studio's refresh handler. Chromium WebCodecs encodes the unmodified canvas at device scale 1. Playback uses the original 240× clock. The performance figures below come from separate live runs.

## Reproduce browser checks

The browser tools are optional and run outside the scene. They use Playwright 1.65.1 and its bundled Chromium, installed separately from the shared kit. Make `playwright` resolvable by Node, for example by pointing `NODE_PATH` at the separate installation's `node_modules` directory. Set `PREVIEW_URL` to the loopback **Live** URL printed by the running preview. Run one command at a time.

```sh
node scenes/e09/browser-check.cjs "$PREVIEW_URL"
node scenes/e09/capture.cjs "$PREVIEW_URL" --verify
```

The video check decodes the file, checks dimensions and duration, and seeks to four positions. To regenerate in a separate copy without an existing clip, use `node scenes/e09/capture.cjs "$PREVIEW_URL" --render`. The writer refuses to overwrite the submission.

## Observed results

Tests ran on an Apple M1 Max, macOS 26.6.2 arm64, in headless Chromium 159.0.8154.6. Timings are individual observations under shared machine load.

- The studio replay passed all three timestamps and rewind. All four Node tests passed. The causal check removes the turn in a separate test world and verifies the island disappears. It also checks the next visit, subsequent passes and the next crop.
- A live cold read took 0.36 ms. A cold read one real day later took 6.49 ms. Both matched the advancing timeline. The cold read 30 real days after jam close reached `2046-10-14T13:30:00Z` in 158.35 ms, with 277 bytes of serialized scene state. These measurements exclude rendering and browser startup.
- A 30-second live observation at 1280 × 800 counted 721 draws, about 24.03 fps. The short final checks below count actual draws inside host callbacks. Callback time excludes GPU completion. The host limits updates to 24 fps, so individual intervals can straddle refresh boundaries.

| Mode at 1280 × 800 | Draws / elapsed | Mean fps | Median interval | 95th percentile interval | 95th percentile callback |
| --- | --- | --- | --- | --- | --- |
| Normal | 120 / 5.0005 s | 24.00 | 49.5 ms | 50.1 ms | 1.0 ms |
| Reduced | 120 / 5.0009 s | 24.00 | 33.8 ms | 50.1 ms | 0.4 ms |

The first preview load and draw took 1.61 s. A change to a 390 × 844 CSS viewport took 1.457 s, and returning to 1280 × 800 took 0.933 s, including the browser reply. Crossing aspect ranges repaints the cached sky and foreground synchronously. The portrait view keeps the bird, mower and nest together. At very wide or narrow aspect ratios the view can stretch slightly.

After the live timing runs, the browser test set the wall time to each review instant. A synthetic hidden interval produced no further draws. The host caught up on the first visible frame in 1.0 ms. A synthetic non-persisted page exit took 0.7 ms and stopped further draws. Returning from the portrait view or reduced motion recovered the original pixels. All three cold frames and the reloaded aftermath matched the live test at the corresponding times.

Reduced motion suppresses ambient flocks, insects, swaying stems and leaf movement, and damps the wing beats and scythe swing. The clock, essential paths and consequences continue. This path uses Canvas 2D throughout. There is no alternate GPU renderer. The phone size was emulated. Physical phones, other browsers, actual OS suspension and dates beyond the 30-day longevity check were not tested. The engine still replays from the epoch on cold access and retains its standard step limit.

## Art and credits

The invented Merecombe Hayfield, figures, plant life, atmospheric studies, brush marks, animation and tests were created for this entry. All imagery is generated locally in code. The scene loads no external illustrations, fonts, audio or data.

Dwight William Tryon's *Evening Landscape* (private study 36) informed the broken olive and violet strokes and the narrow tonal distance between the hills and the sky. The other Tonalism studies were Whistler's *Old Battersea Bridge* and *The Falling Rocket* and Inness's *The Home of the Heron*. None of the reference reproductions is included in the painting.

The studio supplies the preview, common environment and Living Timeline **0.3.0-alpha.1**, revision `4fefaab7ac5540abfa32bb02c809afe24290fb9c`. Living Timeline is copyright © 2026 Dylan Steele, distributed under the [MIT license](../../engine/LICENSE).

