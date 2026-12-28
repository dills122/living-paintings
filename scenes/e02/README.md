# Where the Snow Stops

*Living Paintings · Edition 01 · E02 · Japanese shin-hanga*

A black pine hangs over the high dune at Shirasuna Point, a fictional Japanese coast. Follow the fence from the near corner to the cutter in the red scarf. Snow piles up behind the woven reeds. The wind scours open bays down to sand.

## Run privately

Keep this directory at `scenes/e02/` inside the supplied studio with its original engine, shared host and lockfile. Run the commands below at the studio root with Node 22.23.3 and npm 10.9.9. The submission checks used `fnm exec --using=22.23.3 --` before each Node or npm command. If dependencies are absent, use the studio's `npm ci` first. The scene needs no extra runtime packages.

```sh
npm run preview -- e02
```

Open the printed **Live** URL. No input or audio is required. The host owns the clock, visibility changes and drawing loop. The three other printed URLs accept a world instant directly via `?at=`. The scene exposes no controls. Stop the preview with Ctrl+C.

| Setting | Value |
|---|---|
| Origin | `2026-12-28T01:20:00Z` |
| Clock | 240×, including time away. One day takes six real minutes. |
| Seed | `shirasuna-umikaze-07` |
| Local zone | Asia/Tokyo, fixed UTC+09:00 |
| Engine | Living Timeline `0.3.0-alpha.1` at `4fefaab7ac5540abfa32bb02c809afe24290fb9c` |
| Renderer | Native Canvas 2D. The same path handles all sizes and reduced motion. |

## What survives a visit

The cutter sets out at 06:38 and 08:31 local time while there is work to do. Each successful trip ties a screen 76 world minutes after it starts. Snow then collects for 100 world minutes. Footprints soften and disappear. The tied screens, cut stems and shelter remain.

Heavy snow can stop the second trip. The abandoned bundle stays beside the unfinished bay. A gale can break mature sections and expose the sand again. The cutter salvages fallen material before cutting another strip of standing reeds. The view remains a winter scene across the simulated calendar. The sun, moon, weather and snow are artistic cycles.

The engine records a tie time and loose-reed flag for each of nine bays, the harvest count and recent events. Drawing never changes this history. The press caches the coast, pine and fence separately. The moving snow, reeds, rope, footprints and water are drawn from the snapshot. Small screens keep the bend of the fence and extend the sky and dune vertically. Reduced motion holds the wind and water still and shows the cutter in discrete positions while the work and light continue.

### Review frames

These [1280 × 800 images](evidence/) use the same camera and seed.

| World UTC | Image | Visible evidence |
|---|---|---|
| `2026-12-28T21:35:00Z` | [Before](evidence/before.png) | Three screens. Sand between the open stakes. |
| `2026-12-28T22:18:00Z` | [During](evidence/during.png) | The cutter brings the first bundle. A strip of stubble and tracks appear. |
| `2026-12-29T03:05:00Z` | [After](evidence/after.png) | Five screens, two new drifts and a bare sixth bay. The cutter has left. |

[First proof](evidence/first.png) and [thumbnail](evidence/first-thumb.png) preserve the earlier composition study with seven screens. That study predates the live history.

### Silent capture

[Watch the 30-second WebM](evidence/motion.webm) at normal playback speed. The world interval starts at **2026-12-28T21:30:00Z** and ends just before **2026-12-28T23:30:00Z**. The first trip fits in full. The first two dated proofs occur at 1.25 s and 12 s.

Recording began at wall UTC `2026-12-28T02:33:22.669Z`. The recording uses the local preview's unmodified live scene. The capture test controls the browser clock and animation callbacks. It advances the world by exactly 10 seconds per frame for 720 frames at 24 fps and 240× speed. WebCodecs encodes only the 1280 × 800 canvas as VP9. The WebM has one video track. Its two in-range source frames are checked against the PNGs before compression. The decoder reported 30.000 seconds at 1280 × 800 with zero audio tracks. The two checked frames had mean absolute RGB channel errors of 2.81 and 3.03 on a 0–255 scale. Twelve decoded frames were visually inspected through the last tenth of a second.

## Reproduce the checks

```sh
npm run replay -- e02
node --test scenes/e02/replay.test.js
```

The shared replay passed all three instants, including rewind. All four scene tests passed. They check the exact tie boundary, snow accumulation, a bare gap, the fading trail, an interrupted trip, salvage, gale damage and later repair. They also compare live, next-day and one-week cold reads against day-by-day advancement.

For optional browser tests use Playwright with its matching browsers. The scripts resolve the `playwright` module normally or through the `PLAYWRIGHT_PATH` environment variable. Set `PREVIEW` to the printed live URL in a second terminal. Run one command at a time.

```sh
node scenes/e02/verify-browser.mjs "$PREVIEW"
node scenes/e02/measure.mjs "$PREVIEW" chromium
node scenes/e02/measure.mjs "$PREVIEW" firefox
node scenes/e02/measure.mjs "$PREVIEW" webkit
node scenes/e02/capture.mjs "$PREVIEW"
```

The last command checks the saved video. In a separate working copy, appending `--record` regenerates it. The two archival checks use exact PNG bytes in the supplied Chromium build. Other rasterizers or browser builds may encode identical-looking pixels differently.

All six Chromium comparisons between a running preview with a test clock and fresh fixed seeks matched. They included an interrupted trip, a later repair and a jump to tomorrow. Reloading each evidence frame reproduced the PNG bytes. Resizing to 390 × 844 and back, then enabling and disabling reduced motion, restored the original frame.

## Timing and limits

The machine was an Apple M1 Max with 64 GiB RAM on macOS 26.6.2. Tests ran sequentially with Playwright 1.65.1, headless desktop browsers, DPR 1 and shared system load. Desktop was 1280 × 800. Portrait was a 390 × 844 desktop viewport. No physical phone or tablet was tested.

Each live sample had a 400 ms warm-up. Desktop ran for three seconds and each other mode for two. The test counts animation callbacks that actually painted the connected canvas. Gaps measure time between those callbacks, including scheduling jitter. They do not measure display presentation. The host targets 24 fps.

| Browser | Desktop fps | Portrait fps | Reduced desktop fps | Desktop gap median / p95 | Reduced gap median / p95 |
|---|---:|---:|---:|---:|---:|
| Chromium 159.0.8154.6 | 24.00 | 23.90 | 24.00 | 33.9 / 50.1 ms | 34.0 / 50.4 ms |
| Firefox 159.0 | 24.00 | 23.96 | 23.89 | 42 / 43 ms | 42 / 53 ms |
| WebKit 27.2 | 24.07 | 24.10 | 24.10 | 34 / 50 ms | 39 / 51 ms |

An additional 32-second Chromium live sample averaged 24.03 fps. Its p95 gap was 50.1 ms. The longest gap in the short reduced-motion Firefox sample was 98 ms.

| Browser | Load to first canvas | Resize to portrait / back | Resume | Dispose |
|---|---:|---:|---:|---:|
| Chromium | 495 ms | 135 / 337 ms | 1.5 ms | 0.6 ms |
| Firefox | 698 ms | 218 / 675 ms | 65 ms | below timer resolution |
| WebKit | 457 ms | 153 / 370 ms | 3 ms | 0.5 ms |

Load and resize include test harness latency. A simulated visibility change stopped canvas draws for 550 ms. Restoring visibility drew the current frame immediately. A simulated non-persisted page hide released all three cached canvas layers and stopped subsequent draws in each browser. Resume and dispose times measure synchronous event handling. OS tab eviction, extended background suspension, thermal endurance and physical-device performance remain untested. Canvas 2D is required. There is no separate GPU backend or fallback.

Cold reads replay events from the origin. In one Node run the current instant took 0.65 ms, tomorrow took 14.27 ms and one real week ahead took 88.57 ms. Other runs were slower. Two 30-real-day cold reads completed in 4.05 s and 1.09 s under different loads. The later read reached `2046-09-25T01:04:10.080Z` with 516 bytes of JSON state. Longer intervals are untested and may encounter the original engine's step limit. Its protections remain unchanged.

## Materials and credits

The artwork, figure, geometry, paper grain, brush marks, weather and motion are original procedural drawings for this entry. The paper colour is reserved for snow. Short diagonal cuts cross successive layers of paler silhouettes. The visual study was Kawase Hasui, *Evening snow on the canal*, private study wall 05. No reference pixels, fonts, third-party art or audio are embedded.

Living Timeline is by Dylan Steele, distributed under the [MIT license](../../engine/LICENSE). The shared jam studio supplies the host and preview bundler. Playwright is used only for tests and capture.
