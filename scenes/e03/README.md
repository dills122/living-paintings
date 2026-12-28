# The River Keeps Both Roads

**Urban Impressionism · city-scale · native Canvas 2D**

From the customs tower in Veyra, follow the steamer around the bend. The main landing is just below the copper dome. When rubble gathers there, look for a line of coats moving along the quay, then for open water advancing behind the bow. On a later visit the rubble is gone. The pale channel beside the dark one tells you where the boat used to go.

## Launch

Keep this directory at `scenes/e03/` inside the supplied Edition 01 studio. Run the commands from the studio root in Node 22.23.3 and npm 10.9.9 with the pinned modules installed. A clean copy without modules uses the studio's `npm ci`. This entry has no additional runtime package or network dependency.

```sh
npm run preview -- e03
```

Open the printed **Live** URL and leave it running. The painting has no controls. The other three URLs use `?at=` with a world instant for review. Use Ctrl-C to close the preview.

## Clock and evidence

Living Timeline `v0.3.0-alpha.1` at `4fefaab7ac5540abfa32bb02c809afe24290fb9c` drives a UTC world. The epoch is `2026-12-28T01:12:00Z`, the seed is `veyra-floe-17` and the speed is **24×**. A twelve-minute leg lasts thirty real seconds, including the stop. The host translates elapsed wall time once. The scene reads that frame, including time away.

| File under `evidence/` | World UTC | What to look for |
| --- | --- | --- |
| [first.png](evidence/first.png) | 2026-12-28T09:43:48Z | Original approved composition study, kept unchanged |
| [before.png](evidence/before.png) | 2026-12-28T08:57:08Z | One lane, ferry approaching the main landing |
| [during.png](evidence/during.png) | 2026-12-28T09:20:20Z | Jam below the dome, first cut partway to the fish stairs |
| [after.png](evidence/after.png) | 2026-12-28T09:43:48Z | Jam cleared, left lane freezing, right lane in service |
| [motion.webm](evidence/motion.webm) | 2026-12-28T09:12:00Z to 09:24:00Z, end exclusive | First diverted crossing |

The four PNGs are anonymous 1280 × 800 images. The three history frames are from the live implementation. `first.png` predates the timeline and retains the original study's ice pile.

### Why the fork persists

`world.js` plans packs using keyed choices. The first arrives at 09:06 UTC. The next outward trip at 09:12 takes the steamer east. It finishes its cut at 09:23. The pack clears at 09:30. For this seed the ferry keeps using the eastern passage until 10:00. Normal service then reopens the western channel and the eastern one freezes. Later packs vary in pressure, timing and duration. Detours take four, six or eight legs so a service change always begins back at the south pier.

The world keeps both cut times and the four most recent deposits of ice. Channel visibility, refreezing, displaced floes and route selection follow these facts. The engine clock supplies the ordinary crossings without scheduling an event per frame. `navigation.js` measures both paths and turns the keel through the bend. The twin-ended ferry backs out of the northern stop. `index.js` reuses textured world-space plates, paints small moving areas separately and releases the canvases on disposal. The longer backing dimension is capped at 2048 pixels. Native Canvas 2D is the sole production path.

## Reproduce the checks

```sh
npm run replay -- e03
node scenes/e03/trace.test.mjs
node scenes/e03/evidence.test.mjs
```

The studio test compares a running cursor, cold reads and rewind. The scene test also checks the jam boundary, the stored eastern cut, the refrozen western lane after clearance, persistence after normal service resumes, and the bounded deposit list. Both passed. The offline evidence test also passed. It checks PNG dimensions and uniqueness, the original checksum, and every video timecode. One sample on the review machine produced the following results. Each cold measurement includes constructing a fresh world and reading state, with rendering excluded.

| Visit | World instant | Cold read | Diversions | State as JSON |
| --- | --- | ---: | ---: | ---: |
| Live | 2026-12-29T06:12:13.896Z | 2.14 ms | 7 | 532 bytes |
| After 24 real hours | 2027-01-22T06:12:13.896Z | 14.17 ms | 175 | 489 bytes |
| After 30 real days | 2028-12-18T06:12:13.896Z | 445.31 ms | 5,047 | 493 bytes |

The launch time changes these results. Cold cost grows with elapsed days because this engine rebuilds from the epoch. Its default 250,000-step guard is intact. Longer horizons were not tested.

### Optional browser helpers

Use Playwright 1.65.1 with its matching browsers installed separately for these checks. Run from a second shell at the studio root with the preview still open. Set `PW` to a resolvable Playwright module name or its installed module directory. Set `LIVE` to the printed loopback URL without a query string before running this block.

```sh
PW=playwright
node scenes/e03/study.mjs "$PW" "$LIVE"
node scenes/e03/observe.mjs "$PW" "$LIVE" 6 chromium
node scenes/e03/observe.mjs "$PW" "$LIVE" 6 firefox
node scenes/e03/observe.mjs "$PW" "$LIVE" 6 webkit
```

Run one browser at a time. `study.mjs` checks the original study's digest and compares three fresh Chromium captures against the saved PNGs. All matched byte for byte here. Browser builds and rasterization can affect PNG bytes across machines. Append `--write` only to regenerate the three history PNGs in a working copy. The tool never writes the first study.

## Browser observations

Apple M1 Max, 10 logical CPUs, 64 GiB, macOS 26.6.2 arm64. Tests ran sequentially in headless Playwright browsers on a shared machine. Each sample counts visible canvas repaints only, using the draw of the cached panorama as the frame boundary. Desktop used 1280 × 800 at DPR 1 for six seconds after warm-up. The phone column uses a three-second **emulated** 390 × 844 CSS viewport at DPR 2 with a 780 × 1688 backing canvas. Both used the ordinary live clock. Intervals are in milliseconds.

| Browser | Desktop fps | Desktop p50 / p95 / max | Phone fps | Phone p50 / p95 / max |
| --- | ---: | ---: | ---: | ---: |
| Chromium 159.0.8154.6 | 24.04 | 34.2 / 50.1 / 51.0 | 24.06 | 34.3 / 50.4 / 50.9 |
| Firefox 159.0 | 23.99 | 42.0 / 43.0 / 57.0 | 18.96 | 47.0 / 96.0 / 150.0 |
| WebKit 27.2 | 23.99 | 41.0 / 54.0 / 60.0 | 23.16 | 41.0 / 57.0 / 131.0 |

A separate 30-second Chromium desktop run averaged 24.00 fps with p50 34.4 ms, p95 50.6 ms and maximum 51.1 ms. The phone-sized Firefox and WebKit runs fell below the target. Treat these as short observations on this machine. Physical phones, power draw, sustained thermal load and GPU memory were not measured.

| Browser | Startup through two frames | Reduced motion gap | Resize down / back | Resume | Disposal dispatch |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium | 1,301 ms | 2,016.6 ms | 26.6 / 20.0 ms | 25.6 ms | 0.90 ms |
| Firefox | 1,679 ms | 2,013.0 ms | 50.6 / 50.9 ms | 33.3 ms | < 1 ms |
| WebKit | 2,067 ms | 2,004.0 ms | 82.1 / 38.4 ms | 37.4 ms | 1.00 ms |

Reduced motion holds an exact view for about two seconds between updates. Resize timing includes Playwright's viewport change and detection of the requested canvas width at DPR 1. Resume timing includes the visibility event and observation of the first repaint. The harness simulated a hidden document for 275 ms with no repaints and advanced the test wall clock a full day. All three resumed images matched a direct URL and reload at that instant. Synthetic pagehide dispatch includes disposal. No paints followed for 330 ms. These tests do not measure operating-system suspension or garbage collection.

## Silent motion capture

```sh
node scenes/e03/capture.mjs "$PW" "$LIVE" --probe
node scenes/e03/capture.mjs "$PW" "$LIVE"
```

The probe encodes one second in memory. The full command replaces `evidence/motion.webm` in a working copy. The capture tool drives the unmodified studio preview in a private Chromium tab, supplying deterministic wall time and advancing the preview callback once per frame. Frame zero is **2026-12-28T09:12:00Z world UTC**, equivalent to 2026-12-28T01:32:00Z on the 24× wall clock. Every output frame advances the world by exactly one second. The last sample is 09:23:59Z. The file plays at 24 fps for 30 seconds. Encoding time is independent of playback time.

The recording run began at **2026-12-28T02:29:29.366Z** on the host. Chromium 159.0.8154.6 encoded 720 frames of 1280 × 800 VP9. The 41,925,290-byte WebM has one video track and no audio. A decode check sampled the moving red hull at four positions, and a separate on-disk check verified all 720 timecodes and 15 keyframe clusters.

The submitted movie's SHA-256 is `c0cae1f27e0ec2819fa735d8bb9358a1896189681195c42855e0f53772349fa6`. Encoder builds can produce different file bytes from identical scene frames.

## Credits and provenance

Original site, composition, palette, brush algorithms, animation and timeline by contestant E03 for Living Paintings Edition 01. Camille Pissarro's *The Boulevard Montmartre on a Winter Morning* (supplied study 11) informed the warm broken whites and the diminishing clusters of coat and hat marks. The four Urban Impressionism studies were visual references only. All pictured material was generated in code. No reproduction, imported visual asset, audio track or font is embedded.

The studio supplies Living Timeline and its [MIT license](../../engine/LICENSE), the preview host and the pinned build tools. The optional evidence helpers use Playwright, browser WebCodecs and a small local WebM writer. No additional package is required to view the scene in the studio.

