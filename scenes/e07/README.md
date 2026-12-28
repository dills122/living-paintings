# Daylight by the Ton

*E07 · Industrial Romanticism · Gull’s Teeth shipbreaking beach*

Look along the anchor chain. Each time the winch takes the weight of a plate, another strip of sky opens between the ribs. Count the gaps in the reflection, then look at the lighter under the crane. While a plate hangs from the hook those two counts disagree.

## Run in the supplied studio

Keep this folder at `scenes/e07/`. Run the following from the repository root with the studio’s pinned packages installed. The tested toolchain was Node 22.23.3 and npm 10.9.9.

```sh
npm run preview -- e07
```

The preview prints the live loopback URL and three fixed URLs. The public scene plays unattended. The studio alone handles `?at=<UTC world instant>`, page visibility, resize, motion preference and the 24 fps draw schedule. To reproduce a still use the corresponding fixed URL at 1280 × 800 CSS pixels and device pixel ratio 1, in full motion mode.

| Evidence | Exact UTC world instant | What to look for |
| --- | --- | --- |
| [Before](evidence/before.png) | 2026-12-28T02:16:00Z | The starter opening admits a sliver of light. The lighter is empty. |
| [During](evidence/during.png) | 2026-12-28T07:35:00Z | Three plates have left the hull. Two lie on the lighter, and the third hangs in the slings. |
| [After](evidence/after.png) | 2026-12-28T20:43:00Z | The crew has left. Five cut bays join the original opening. Five plates await the tow. |

The [approved first still](evidence/first.png) and [thumbnail](evidence/thumbnail.png) preserve the composition study from the earlier round. The three dated images above come from the finished timeline.

## Clock and history

- Seed `gulls-teeth/iron-umber/07`. Epoch `2026-12-28T01:28:00Z`. Zone UTC. The studio multiplies elapsed wall time, including time away, by **240** once.
- A 12-hour tide takes three real minutes. Each vessel occupies the berth for two ebbs. The torch scores a seam, the ship’s tackle pulls the empty block inboard and the crane lifts the freed plate across the channel. One transfer, including the empty return, takes 30 real seconds.
- The engine records a cut at the start of a carry and lands that same numbered plate at its end. A seeded rough second flood ends the first vessel’s work one plate early. The plate still aboard, the wider opening, its reflection and the loaded lighter survive the crew’s departure.
- The tug takes the lighter out on the second flood. The tally of shipped plates carries over. The next ship enters under fog with its own paint, weathering and swell. The inventory holds at most six plates plus cumulative counts. A new ship takes the berth every six real minutes. The first change happens 5 minutes 52.5 seconds after the epoch.
- Reduced motion holds a pose for each job, stills free-running effects such as sparks, water and pennant flutter, and preserves the tide, slow tow and inventory changes.

## Silent motion evidence

[The third plate](evidence/motion.webm) covers `2026-12-28T06:43:00Z` through `2026-12-28T08:43:00Z` exclusive. The 30-second VP9 WebM has one video track, 1280 × 800, 24 fps. The first frame shows the cut in progress. The plate separates at 7.5 seconds, crosses the review composition at 13 seconds and lands at 21.5 seconds. The hook returns empty.

The capture uses the unmodified `mount`, `resize`, `draw(frame)` and `dispose` path with the studio’s `buildWorld`. For frame `i` from 0 through 719, the world instant is the start plus `i × 10,000` milliseconds. The last sampled instant is `08:42:50Z`. WebCodecs encodes the canvas immediately after each draw. Rendering offline preserves the 240× clock regardless of encoding throughput. No screenshots are interpolated and no audio, overlays or test interface are recorded.

## Reproduce the checks

```sh
npm run replay -- e07
node scenes/e07/trace.test.js
```

Both passed. Studio replay compares forward reads, fresh direct seeks and rewind. The entry test follows plate 3 through the transfer, checks the return stroke at its boundaries, verifies the five-plate evening trace and checks conservation through a change of ship. It compares one-shot cold reads with an independent cursor advanced in bounded increments.

| Cold read | World instant | One measured run |
| --- | --- | ---: |
| Jam close | 2027-01-27T21:28:00Z | 2.61 ms |
| One real day after close | 2027-09-24T21:28:00Z | 20.30 ms |
| Thirty real days after close | 2046-10-14T21:28:00Z | 431.81 ms |

At the last instant, simulated day 7,230, 41,349 plates had been cut and 41,343 shipped. Cold times measure world reconstruction only and vary with load. A separate cold run at that horizon took about 835 ms. The empty hook’s 19-minute return is interpolated from the engine clock after each landing. This removes two scheduler steps per plate, leaving at most 30 per simulated day. The engine’s 250,000-step guard is intact. Later visits beyond the tested horizon may eventually hit it. The test includes the actual live time and live time plus 24 hours when within that horizon.

### Optional browser checks and recording

The studio runtime needs no extra packages. These two optional scripts use an existing Playwright installation and its Chromium browser. The tested Playwright version was 1.65.1. If Playwright is installed outside the project, point `NODE_PATH` at its containing `node_modules` directory for these commands. Keep the studio lockfile unchanged.

Set `PREVIEW_URL` to the live URL printed by the preview, with no query string. The exact mode also checks the saved PNG bytes. Omit `--exact` on a different graphics backend, where small raster differences are possible.

```sh
node scenes/e07/browser-check.cjs "$PREVIEW_URL" --exact
node scenes/e07/capture.cjs --probe
node scenes/e07/capture.cjs
```

The four-frame probe stays in memory. The full command writes `evidence/motion.webm` after verifying the packet timestamps, duration, dimensions and three decoded samples against the drawn frames. It bundles the studio modules in memory with the pinned esbuild and uses an intercepted loopback origin for WebCodecs. No server, external assets or network downloads are needed for the recorder.

### Observed browser behavior

Chromium 159.0.8154.6, headless, Apple M1 Max, ANGLE Metal, DPR 1. Timings are intervals between WebGL draw submissions in short live samples under shared machine load. They do not measure display presentation.

| View | Draws | Sample span | Mean fps | Median interval | 95th percentile |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full, 1280 × 800 | 121 | 5.00 s | 23.99 | 48.0 ms | 51.1 ms |
| Reduced, 1280 × 800 | 72 | 2.95 s | 24.06 | 39.1 ms | 51.1 ms |
| Portrait viewport, 390 × 844 | 54 | 2.22 s | 23.91 | 40.3 ms | 51.5 ms |

All three fixed captures matched the saved PNGs and the live clock set to the equivalent wall instants. Reload, rewind, portrait-to-landscape resize and switching motion preferences passed. In portrait the framing keeps the cutters, bow and hook visible while cropping the distant stack.

Headless Chromium reported both tabs visible when the second came forward. The separate simulated visibility check paused drawing, advanced the clock from the lift to the evening, then resumed on the exact after image. A simulated non-persisted page exit stopped further draws and released six textures and one shader program. Actual background suspension, physical phones and other browsers remain unverified. An earlier software WebGL test using SwiftShader ran below target, around 16 fps at 1280 × 800. The scene requires WebGL 2.

## Artwork and credits

The visual study was Philippe-Jacques de Loutherbourg’s *Coalbrookdale by Night*, supplied private board 25. I used its sharp dark silhouettes against luminous air and fire reflected through layers of smoke. The place, ship, crew, crane, tug, atmosphere, bristle marks and water are original and generated in code. The study image is absent from the scene.

Three.js WebGLRenderer renders the painting. The geometry of the hull, exposed ribs, equipment, figures and flats is drawn into seeded texture plates. GLSL combines them with turbulent smoke, broken water reflections, torchlight and grain. The studio owns time and scheduling. The renderer reads the snapshot without mutating history.

- Living Timeline `0.3.0-alpha.1`, revision `4fefaab7ac5540abfa32bb02c809afe24290fb9c`, © 2026 Dylan Steele, [MIT license](../../engine/LICENSE).
- Three.js `0.185.1`, © 2010–2026 three.js authors, MIT. Supplied studio bundler esbuild `0.28.2`.
- No imported photographs, fonts, recorded audio, music or third-party visual assets.

