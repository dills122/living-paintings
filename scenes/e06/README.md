# The Bite in the Ring

**Living Paintings · Edition 01 · E06 · Northern Renaissance**

From the watchtower at Vlierdam, follow the red coats round the dike. At low water, the carriers weave willow between the broken posts and the cart brings stone. When the horse turns home, look for the stain across the plaster of the three low houses. It shows where the sea reached before the work began.

## Run in the jam studio

Keep this directory at `scenes/e06/` in the supplied studio. Run the commands from the studio root with Node 22.23.3 and npm 10.9.9. Use the studio's installed modules, or run `npm ci` with its original lockfile on a fresh installation. No entry-specific packages are needed to run the painting.

```sh
npm run preview -- e06
```

Open the live URL printed by the preview. The scene runs unattended, silently, on native Canvas 2D. The three other URLs use `?at=` with an exact UTC **world** instant. Those private controls belong to the preview. The painting has no controls.

The seed is `vlierdam-basket-17`. Time advances at **360×** from `2026-12-28T01:30:00Z`, including time away. One simulated twelve-hour tide takes two real minutes. The sky, weather, coastal topography and flood levels are artistic models of an invented place.

## Look twice

| Anonymous evidence | UTC world instant | What to look for |
| --- | --- | --- |
| `evidence/before.png` | 2026-12-28T02:30:00Z | All three low cottages are flooded. The line of broken piles is open. |
| `evidence/during.png` | 2026-12-28T06:45:00Z | The cart approaches the workers. Woven willow appears at the edges of the breach. |
| `evidence/after.png` | 2026-12-28T14:30:00Z | The same outside tide now floods one cottage. Red pennants mark the stone-filled work. |

The three 1280 × 800 images share one camera and seed. `evidence/first.png` is the original approved composition, preserved from the still review.

The first delivery leaves three sections of stone-filled wickerwork. The modeled water polygon at the next matching tide has **66.2%** of its original area. Later spring tides tear away some of the newest sections. The surviving stretches continue to protect the pasture as the crew returns.

## Motion evidence

`evidence/motion.webm` is a silent **30.000-second** VP9 clip. The cart finishes unloading, the pennants go up and the crews move back along the dike as the water returns. The clip starts at **2026-12-28T08:12:00Z world time** and covers the next three simulated hours at the original **360×**. The exclusive end is 11:12:00Z. Frame 719 shows 11:11:45Z.

The recording job began on 2026-12-28 at 02:33:12 UTC. `capture.cjs` sampled the original studio live page with a test-only wall clock starting at 01:31:07Z on that date. The test page delivered one animation callback per sample. The shared runtime read the simulated wall time and applied the manifest speed. Each of the 720 canvas frames advances 15 simulated seconds, with playback timestamps spaced at 24 fps. The encoder ran independently of playback speed. No scene code changed for capture.

The browser's WebCodecs encoder supplied 1280 × 800 VP9 video to a single-track WebM writer. There is no audio stream, text, UI or extra artwork in the recording. A separate Chromium launch decoded the saved file and checked its duration, dimensions and four frames against the preview. The largest mean absolute RGB difference across the four samples at 320 × 200 was 4.85 levels out of 255, rounded up.

## Replay and browser tests

```sh
npm run replay -- e06
node --test scenes/e06/trace.test.js
```

The shared replay passed all three instants. The four Node checks passed. They cover the difference between weaving and ballasting, an exact event boundary, the first return at equal outside tide, the loss and rebuilding of recent work, and cold seeks. The live and next-day tests compare fresh reads with incremental playback. Outside the supported clock range they use the jam close as a repeatable wall-time sample.

| Node cold read | Measured time |
| --- | ---: |
| Live at 2026-12-28T02:23:47.770Z wall time | 1.36 ms |
| One real day later | 40.19 ms |
| Thirty real days from the epoch | 860.40 ms |

At 10,800 simulated days the history had 21,600 deliveries and the serialized scene state occupied 261 bytes. Cold replay still starts at the epoch. The engine's 250,000-step guard remains enabled. This schedule uses about 23 steps per simulated day. Fresh visits beyond the tested 30 real days may reach the guard. No longer range was tested.

### Optional browser tools

The test scripts use Node's standard module resolution for Playwright. The measured setup used Playwright 1.65.1 with its headless Chromium 159.0.8154.6. Provide Playwright and its browser separately from the pinned studio dependencies. If using a separate installation, set `NODE_PATH` to the directory containing the `playwright` package. Start the preview and set `PORT` to the printed port. Run one command at a time.

```sh
node scenes/e06/study.cjs "$PORT" compare
node scenes/e06/study.cjs "$PORT" live 6500
node scenes/e06/study.cjs "$PORT" lifecycle
node scenes/e06/capture.cjs "$PORT" verify
```

`compare` reproduced all three PNGs byte-for-byte in the measured browser. Pixel equality on another browser build is untested. `verify` decodes the saved clip and compares four samples against direct preview renders. To regenerate the movie, replace `verify` with `capture`. That command overwrites the clip after validation and requires a browser with a VP9 WebCodecs encoder.

## Performance and limits

Measured locally on an Apple M1 Max with 64 GiB of memory, macOS 26.6.2. These are short headless samples with device scale factor 1. The timer counts draws of the cached background on the visible canvas. It measures the scene's draw interval, which can differ from physical display presentation.

| Live viewport | Draws | Average fps | Median interval | 95th percentile | Longest interval |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 800 | 157 | 24.00 | 40.80 ms | 48.50 ms | 58.60 ms |
| 1280 × 800, reduced motion | 4 | 1.00 | 1000.00 ms | 1000.10 ms | 1000.10 ms |
| 390 × 844, portrait emulation | 72 | 23.93 | 49.00 ms | 50.80 ms | 50.90 ms |

- The three fresh fixed pages reported ready in 1.78–1.83 seconds including loading the preview. Live startup was 1.92 seconds. Changing orientation rebuilds the painted ground. Resizing to portrait took 1.87 seconds, then returning to landscape took 1.99 seconds and reproduced the original pixels.
- Reduced motion holds the fast gestures still and updates the world roughly once per second. No draws occurred during the 350 ms simulated hidden interval. The test advanced the clock by 120 real seconds while hidden. Dispatching the visible event and drawing the matching after image took 4.70 ms.
- A simulated non-persisted page hide took 0.50 ms to dispatch, with no additional draws over 350 ms despite a resize and time jump. These checks exercise the host's visibility and teardown handlers. OS backgrounding, physical phones, other browser engines and prolonged thermal behavior remain untested.

## Authorship and credits

The composition, code-drawn figures, pigments, skyscape and movements were created for this entry. The visual study was Pieter Bruegel the Elder's *The Return of the Herd*, from the private reference board. Layered earth colors recede into the haze. Overlapping groups lead the eye between the watchtower, the flooded houses and the repair crews. No reference pixels, fonts, recordings or third-party art are embedded.

`panel.js` paints the landscape and moving layers. `tideline.js` defines the banks and cottage sills. `world.js` schedules deliveries, stores the surviving work and reads the shared clock. `index.js` handles the studio lifecycle. The studio supplies Living Timeline **v0.3.0-alpha.1**, revision `4fefaab7ac5540abfa32bb02c809afe24290fb9c`, under the MIT license in `engine/LICENSE`. Keep that license with the engine.

