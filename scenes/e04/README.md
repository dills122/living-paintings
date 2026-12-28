# A Ring of Straw

American Precisionism · Mercy Well Farm, Nebraska · Native Canvas 2D

Look down from the water tower. A red truss carries water across a circle of alfalfa, and its shadow runs ahead of the wheels. A grain elevator stands at the far end of the road. As the light goes, the lamps on the machine pick out small pools of wet grass.

## What the field remembers

The pivot turns once each simulated day, a quarter turn in thirty real seconds. A bank of six nozzles clogs during the first service interval. The newer end of the missed arc is still green while the older end turns to straw. After the flush, watch for silver spray falling on the yellow ground. Each strip starts recovering only after water physically reaches it again. Later clogs affect different banks for different lengths of time.

The timeline stores the most recent fault, its radius index, the flush time, the repair count and the next service day. The renderer samples crop stress at 96 angles. The last fault can be replaced once the entire field has recovered. The timeline uses seed `mercy-well/alfalfa-17`, epoch `2026-12-28T01:22:00Z` and a constant **720×** rate including time away. The sky follows a stylized late summer day in fixed Central standard time. The zone label is `America/Chicago`. There is no seasonal or DST correction.

## Running the entry

Run these commands from the supplied jam repository root with Node 22.23.3 and npm 10.9.9. The studio uses its existing lockfile and installed packages. For a fresh copy, run `npm ci` first.

```sh
npm run replay -- e04
node scenes/e04/trace.test.mjs
npm run preview -- e04
```

Open the printed live URL for unattended playback. The three printed `?at=` URLs take exact world instants. No clock controls are present in the painting. Fixed images use the same seed, bearing, viewpoint and 1280 × 800 canvas.

| World instant (UTC) | Evidence | Read the spray first |
|---|---|---|
| 2026-12-29T00:22:00Z | [Before](evidence/before.png) | All drops run over green alfalfa. |
| 2026-12-31T00:22:00Z | [During](evidence/during.png) | Six dry drops hang over a growing ring. |
| 2027-01-02T00:22:00Z | [After](evidence/after.png) | The curtain is whole. A golden band remains underneath it. |

[First study](evidence/first.png) is the original still submitted at 2027-01-01T00:22:00Z world time, preserved from the composition review.

## Motion evidence

[Watch the silent 30-second clip](evidence/motion.webm). A later service interval puts the repair directly in view. Frame 0 begins at **2028-07-28T21:22:00Z** in the painting. At frame 360, **2028-07-29T00:22:00Z**, the bank flushes after an 88-hour blockage. The last frame is 2028-07-29T03:21:30Z. The clip ends at 03:22:00Z, six simulated hours after it began.

This is a deterministic capture. The equivalent wall start at 720× is 2026-12-28T20:39:40Z. The actual encoding run began 2026-12-28T02:25:05.549Z. The test bundles the unchanged scene and studio runtime in memory. It calls `buildWorld`, `mount`, `resize` and `draw(world.at(t))` with exactly 30,000 world milliseconds between samples. Chromium WebCodecs encoded the canvas at 1280 × 800 and 24 fps. The included WebM writer muxed a single VP9 video track. Full playback reported 720 frames, 30 seconds and zero decoded audio bytes. Five seeks showed distinct frames, including the dry bank and restored spray. This capture measures scene time independently of rendering throughput.

## Reproducing the browser checks

The painting and Node trace test have no Playwright dependency. For the optional scripts, make Playwright 1.65.1 and its matching browser binaries available in a separate tools installation. Set `NODE_PATH` to that installation's module directory if needed. The jam lockfile is unchanged. With the preview running, set `PREVIEW` to its printed live loopback URL. Run one browser at a time.

```sh
node scenes/e04/tests/browser.mjs "$PREVIEW"
node scenes/e04/tests/meter.mjs "$PREVIEW" 1280 800 6 live
node scenes/e04/tests/inspect.mjs "$PREVIEW" chromium
node scenes/e04/tests/inspect.mjs "$PREVIEW" firefox
node scenes/e04/tests/inspect.mjs "$PREVIEW" webkit
node scenes/e04/tests/clip.mjs
```

The browser test compares the fixed PNGs, exercises live playback, fixes the browser wall clock for deterministic comparisons and tests lifecycle events. Use `node scenes/e04/tests/capture.mjs --check` for an eight-frame encoding check. Running `node scenes/e04/tests/capture.mjs` without the flag regenerates and replaces the movie. Neither operation changes the painting. The capture needs Chromium with VP9 WebCodecs support and the studio's pinned esbuild.

## Observations

Measured on a MacBook Pro with Apple M1 Max, 64 GiB RAM and macOS 26.6.2. These are short headless runs. Timing records the final canvas draw on each frame. Display presentation latency and GPU completion were not measured. The 24 fps studio cadence can alternate between shorter and longer intervals on a 60 Hz animation clock.

| Browser | CSS viewport and DPR | Sample | Mean fps | Median interval | 95th percentile |
|---|---|---|---:|---:|---:|
| Chromium 159.0.8154.6 | 1280 × 800 · 1 | 32 s live, 768 frames | 23.99 | 45.9 ms | 50.5 ms |
| Chromium 159.0.8154.6 | 1280 × 800 · 1 | 6 s final check, 144 frames | 23.97 | 49.6 ms | 50.2 ms |
| Chromium 159.0.8154.6 | 390 × 844 · 2 | 4 s | 23.95 | 47.0 ms | 50.5 ms |
| Firefox 159.0 | 390 × 844 · 2 | 4 s | 23.22 | 42.0 ms | 61.0 ms |
| WebKit 27.2 | 390 × 844 · 2 | 4 s | 23.98 | 35.0 ms | 51.0 ms |

All three portrait tests used **viewport emulation on this Mac**. Each produced three distinct fixed views, live movement and a reduced-motion hold. No physical phone, other OS, mobile thermal run, long soak or integrated gallery switch test was performed here.

- **Cold start and resize.** Chromium's final desktop run reached the first completed draw call in 506.8 ms from navigation. Rebuilding the painted layers on resize took 314 ms going to 390 × 844 at DPR 1 and 483.2 ms returning to 1280 × 800. All three submitted stills matched fresh Chromium screenshots byte for byte. A reload and the round trip restored the same image. Large backing stores are capped at 2.15 million pixels and 2400 pixels per side.
- **Reduced motion.** The same timeline continues underneath a sequence of stills spaced by two world hours, ten real seconds. The browser clock test counted no extra draws at 8.5 seconds and one by 10.4 seconds. Refresh and resume render the requested instant immediately.
- **Lifecycle.** In Chromium a simulated visibility change held the last image while hidden. The resume draw took 14 ms and matched a cold seek. Synthetic non-persisted pagehide dispatch including disposal took 1 ms. Subsequent time and size changes produced no further draws. OS suspension was not tested. Only the studio host schedules animation.
- **History.** Studio replay, direct seek and rewind passed. The trace test found 32 of 96 sectors affected after eight missed hours, all six nozzles restored at the flush and about 92.5% or higher straw intensity in each sector at the after instant. It also verified recovery and a later failure at a different radius. One Node run measured 0.42 ms at live day 30, 3.02 ms at day 750 one real day later and 79.48 ms at day 21,630 after 30 real days. The last read matched a forward cursor after 2,453 repairs with 122 bytes of serialized persistent state. Scheduling work still grows with elapsed days. Longer ranges were not tested and the engine's standard limits remain active.

## Credits

Original setting, composition, geometric drawing, pigment textures, light, irrigation and history code created for this entry. The private American Precisionism board supplied the visual study, George Ault's *The Ricks Barn, Woodstock* (15). Hard planes separate the sunlit metal and the shaded braces. Fine stationary grain holds the broad fields together. No study image, photograph, font, sound or other third-party artwork is shipped.

The supplied studio and Living Timeline **v0.3.0-alpha.1**, revision `4fefaab7ac5540abfa32bb02c809afe24290fb9c`, provide the clock, seed, event scheduling and replay. See the [engine MIT license](../../engine/LICENSE). The project uses the browser's native Canvas 2D renderer. Playwright and esbuild serve only as development tools.

