# The Floor Keeps Midnight

**E10 · Dreamlike Symbolism · Living Paintings, Edition 01**

From the west musicians’ balcony of Meridian Hall, watch the tip of the brass pendulum. It parts the salt on the outward pass and runs back through its own groove. Under the afternoon windows, the floor reflects a sky full of stars.

Every eight seconds the bearing turns. Every twelfth swing the cam lifts the point clear of the salt. Count the white lanes between the stars. They record the strokes the mechanism missed. The oldest cuts fill back in over 32 swings. Small banks of displaced salt last longer at the turning points, where later strokes pack them down again.

## Run the scene

Use the supplied studio with Node 22.23.3, npm 10.9.9 and its pinned modules. Run all commands from the repository root. The installed Living Timeline is `0.3.0-alpha.1`, revision `4fefaab7ac5540abfa32bb02c809afe24290fb9c`.

```sh
npm run preview -- e10
```

Open the printed live URL. The painting runs without input or sound. The three other URLs use the studio’s private `?at=` control to visit the exact instants below. The scene has no controls or animation loop of its own.

The clock runs at **1×** from **2026-12-28T01:28:00Z** in UTC, including time away. The seed is `meridian/orris/1849`.

## Evidence

| File | UTC instant | What to look for |
| --- | --- | --- |
| `evidence/before.png` | 2026-12-28T01:28:00Z | Salt still covers the glass. |
| `evidence/during.png` | 2026-12-28T01:29:32Z | Eleven cuts. The stylus hangs clear of the floor on swing twelve. |
| `evidence/after.png` | 2026-12-28T01:31:29.400Z | Twenty-four complete cuts, two unbroken lanes and a crescent in the exposed glass. |
| `evidence/first.png` | 2026-12-28T01:31:29.400Z | The original approved composition study, preserved separately. |

The three 1280 × 800 review PNGs reproduced byte for byte on Chromium reload and after the replay change. The composition study predates the live history.

### Motion

`evidence/motion.webm` is a silent 1280 × 800 VP8 capture of the installed painting, 720 frames at 24 fps. It begins at **2026-12-28T01:31:00.000Z** in the world and runs for 30 seconds at **1×**. Four seconds in, the cam lifts for the twenty-fourth swing. The next two strokes leave the untouched lane between bands of stars.

The recording run started at **2026-12-28T02:41:11.982Z** on the host. Chromium 159.0.8154.6 produced the 27,801,074-byte file. Playback confirmed a 30.000-second duration and three distinct decoded samples. I also visually checked the saved file at 0.25, 8 and 29.4 seconds.

The capture script samples the live preview at the nearest integer millisecond to each frame time. It holds only the test tab’s wall clock, waits for the studio to draw that instant, then passes the canvas to WebCodecs. The original renderer, timeline, camera and frame scheduler run in the preview. The script writes one video track and verifies frame timestamps, duration, dimensions and distinct decoded samples at the start, middle and end. Encoding time is independent of playback time.

## Reproduce the checks

```sh
npm run replay -- e10
node scenes/e10/trace.test.js
```

The studio replay compares stepped playback, cold reads and rewind. The scene test checks the first cut, the cam, both white lanes, persistence of the first pair of banks after the furrow fills, the first eleven strokes across the change of scheduling and a 30-day visit.

The optional browser checks use Playwright and its installed browsers. Make the `playwright` package available to Node or set `PLAYWRIGHT` to your local package location. It is only a test dependency. With the preview running, set `URL` to its printed **live** loopback URL and run the following individually. The last two commands regenerate evidence. They leave `first.png` alone.

```sh
node scenes/e10/review.cjs "$URL" 6 chromium
node scenes/e10/review.cjs "$URL" 6 firefox
node scenes/e10/review.cjs "$URL" 6 webkit
node scenes/e10/review.cjs "$URL" layout chromium
node scenes/e10/review.cjs "$URL" layout firefox
node scenes/e10/review.cjs "$URL" layout webkit
node scenes/e10/review.cjs "$URL" boundaries
node scenes/e10/motion.cjs "$URL" check
node scenes/e10/review.cjs "$URL" stills
node scenes/e10/motion.cjs "$URL"
```

The numeric argument sets the desktop sample duration in seconds. The layout command isolates the resize check. The boundaries command holds Chromium’s test clock on either side of turnarounds, then compares the live canvas with direct visits to the same times. The motion check encodes and decodes one second in memory without writing a file.

## History and limits

The first day keeps individual engine events for the strokes. From the next day, a lift commits a batch of eleven cuts and the white lane, then takes a keyed engine sample for the next winding. Between lifts, the same calculation projects completed cuts on a copy of the current plate. Use `frame.signals.plate ?? frame.state` for the visible records. The renderer never advances the history.

This brings the count after day one down to 900 cam cycles per day. The engine’s default 250,000-step guard remains in place. The scene keeps at most 33 swing records, 72 paired ledges and one winding. No engine or studio change is required.

| Cold visit in Node | Observed time | Result |
| --- | ---: | --- |
| 2026-12-28T02:23:29.952Z | 107 ms | Matched stepped playback |
| 2026-12-28T04:33:00Z | 38 ms | Matched |
| 2026-12-29T02:23:29.952Z | 321 ms | Matched |
| 2027-01-04T01:28:00Z | 304 ms | Matched |
| 2027-01-27T01:28:00Z | 775 ms | Matched at 30 days |
| 2027-01-27T02:23:29.952Z | 406 ms | Matched at live time plus 30 days |

These are individual observations on a busy machine. The last state occupied 6,231 bytes as JSON. Chromium also matched live and cold pixels at 2026-12-28T02:28:58.470Z and one and thirty days later. Visits beyond this horizon are unverified. Cold replay cost still grows with time and the engine guard can eventually be reached.

## Browser observations

Headless Playwright on an Apple M1 Max, macOS arm64 (Darwin 25.6.0). One browser ran at a time. These are short samples of canvas draw submissions after startup. Display presentation times and battery use were not measured.

| Browser | Desktop draws / elapsed | Mean fps | Median / p95 / longest interval | Portrait fps | Portrait resize |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium 159.0.8154.6 | 144 / 6.001 s | 24.00 | 46.1 / 50.6 / 50.9 ms | 24.09 | 265 ms |
| Firefox 159.0 | 141 / 6.013 s | 23.45 | 42 / 43 / 77 ms | 23.64 | 941 ms |
| WebKit 27.2 | 142 / 6.000 s | 23.67 | 35 / 51 / 110 ms | 23.63 | 309 ms |

Desktop was 1280 × 800. Portrait was a 390 × 844 CSS viewport at DPR 1, sampled for 2.2 seconds. Portrait resize includes test-driver latency from the request to the animation frame following the first draw at the new size. It rebuilds the painted layers. Firefox took almost a second in that test. WebKit recorded two intervals above 80 ms. No physical phone, mobile Safari or other hardware was tested.

| Browser | Reduced motion | Simulated hidden interval | Clock advance on return | Resume handler | Teardown handler |
| --- | --- | ---: | ---: | ---: | ---: |
| Chromium | 1 update in 8.502 s | 1,401 ms | 1,411 ms | 0.8 ms | 0.9 ms |
| Firefox | 1 update in 8.500 s | 1,400 ms | 1,428 ms | 52 ms | 1 ms |
| WebKit | 1 update in 8.501 s | 1,401 ms | 1,422 ms | 1 ms | Below timer resolution |

Reduced motion holds one still per swing and suppresses airborne grains and motes. Synthetic visibility and pagehide events exercised the installed studio listeners. All three browsers submitted zero frames while hidden, resumed from wall time and submitted zero further frames during the 550 ms check after teardown. Handler timings measure synchronous dispatch. Actual OS sleep, background throttling and memory reclamation were not measured.

## Art, code and credits

Original composition, procedural art and local tests by E10. Fernand Khnopff’s *The Abandoned City* (private study 40) informed the broken contours and the warm veil over the arches. The other three Dreamlike Symbolism studies informed the contrast between quiet architecture and an impossible reflection. No reference image, external texture, font, music or recording is embedded.

Native Canvas 2D draws the painting. `hall.js` and `balcony.js` project the masonry, salt bed and rail. `brass.js` draws the weight and its light. `glass.js` exposes the star field along the grooves. `paint.js`, `patina.js` and `sequence.js` supply the marks and seeded grain. `world.js` defines the history and `index.js` mounts the painting. Living Timeline is supplied by the studio. Copyright © 2026 Dylan Steele, MIT license in `engine/LICENSE`. There is no WebGPU path or alternate renderer.

