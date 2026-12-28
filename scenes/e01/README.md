# The Miller’s Red Stitch

From Veyr’s west belfry the eye can travel from an attic window to a lamp on the rampart, up the sack rope and out along a sail. On a second visit, follow the red seam. It goes round with the same wing even after the ladder has gone.

## Watch the mill

Run these commands from the Edition 01 repository root with Node 22.23.3 and npm 10.9.9. The studio’s pinned dependencies must already be installed. A clean copy of the studio can install them with `npm ci`. There is no scene-specific install.

```sh
npm run preview -- e01
```

Open the printed live URL. The wall clock includes time away. The three printed `?at=` URLs take exact **world** instants, with no second speed conversion. No interaction or audio is required. The first composition study is preserved separately in `evidence/first.png` with its `evidence/first-thumb.png` thumbnail.

| UTC world instant | File | What to look for |
| --- | --- | --- |
| 2026-12-28T01:04:00Z | `evidence/before.png` | Intact linen at upper right, a sack rising and four left on the cart. |
| 2026-12-28T01:15:00Z | `evidence/during.png` | The broken wing parked by the ladder, the repair lamp and the first red cloth in the rain. |
| 2026-12-28T01:24:00Z | `evidence/after.png` | The original bearing and lift height, now with a stitched triangle and three sacks on the cart. |

Every twenty world minutes (five real minutes) the lift draws a sack into the loft. The shaft coasts to a halt as the sack tips. A porter takes the next one from the cart. Every fifth delivery sends the cart down the ramp for exchange. The single squall tears the linen at 01:10 UTC. Repair finishes at 01:20 UTC. Later showers leave the patch intact. A new live visit usually starts after the repair. Use the dated views for its origin.

## World and artwork

- `manifest.json` fixes the seed `veyr-west-belfry-73`, epoch `2026-12-28T00:40:00Z`, zone UTC and speed **4×**. The original Living Timeline release is `0.3.0-alpha.1` at `4fefaab7ac5540abfa32bb02c809afe24290fb9c`. The engine and studio stay in the parent kit.
- `world.js` records tear and repair instants, cumulative deliveries and cart exchanges. The timeline supplies keyed randomness, drifting weather and ordered events. Shaft angle integrates braking and acceleration analytically. The renderer never advances history.
- `index.js` exports the studio mount contract. Native Canvas 2D caches the city and the rotating lattice separately. Fine spars and rigging cross a green-grey sky. Broken amber marks pick up the lamps on wet tiles and paving. A small change in headroom accommodates the whole turning wheel. Portrait layouts preserve the moon and mill by revealing more sky and eaves.
- Reduced motion holds representative poses, updating on changes in load, stock or cloth. The scene keeps a painted nocturne at every hour. The clock hands, clouds, lamps and work change while this light treatment persists.

## Reproduce the checks

```sh
npm run replay -- e01
node scenes/e01/trace.test.mjs
```

Both passed. The first compares snapshots across the fixed review instants and rewinds. The second advances through 15,841 snapshots at display cadence, compares fresh worlds, checks the tear and repair, and asserts the cart count, braking continuity, unloading, rewind and persistence.

For the optional browser probes use Playwright with its installed Chromium. The test scripts accept a resolvable `playwright` package or the environment variable `PLAYWRIGHT_PATH` pointing to the local Playwright module. No browser package is imported by the painting. Set `PREVIEW` to the live URL printed by the preview command, including the trailing slash. Run one probe at a time.

```sh
node scenes/e01/motion-check.mjs "$PREVIEW" check
node scenes/e01/motion-check.mjs "$PREVIEW" live
node scenes/e01/motion-check.mjs "$PREVIEW" short
```

`check` compared each dated PNG with a fresh browser render and a reload, all byte-identical on this build. The optional mode `stills` writes the three dated PNGs again. Browser rasterization can differ on other systems.

### Observations

Apple M1 Max, 10 logical cores, 64 GiB RAM, macOS 26.6.2 arm64. Headless Chromium 159.0.8154.6 at device pixel ratio 1. The tests count calls presenting the painted scene on the visible canvas. They do not measure monitor refresh or compositor latency.

| Check | Observed result |
| --- | --- |
| Normal play at 1280 × 800 | 721 presentations spanning 29,998.7 ms after warmup. Mean 24.00 fps, p95 interval 50.7 ms. A short follow-up measured 24.00 fps and 50.5 ms p95. |
| Reduced motion | 0 new presentations during the 1.2 s quiet sample. The image held between state changes. |
| Resize | Viewport emulation at 390 × 844, 844 × 390 and back to 1280 × 800. All resumed. A sample took 1057.6 ms and 713.0 ms to rebuild the portrait and landscape plates, then 1.0 ms for a cached resize. |
| Hidden and resumed | Headless tabs stayed visible, so the test simulated `document.hidden` and sent `visibilitychange`. No presentations during 2.1 s hidden. The first resumed frame matched a fresh seek pixel for pixel. One resume event to completed draw took 0.4 ms. |
| Teardown | Synthetic nonpersisted `pagehide` dispatched in 0.7 ms. No further frames in 460 ms. The capture test also aborts and disposes the mount. |
| Engine-only cold reads | One run took 0.68 ms at the live instant, 1.76 ms one real day ahead and 52.98 ms thirty real days ahead. A busy run reached 331.03 ms at the last distance. State serialized to 113–118 bytes. |

Physical phones, native tab suspension, other browsers, prolonged thermal load and visits beyond thirty real days were not tested. Replay cost grows with scheduled events since the epoch. The engine’s step guard remains enabled. Canvas 2D is the only renderer and requires a working 2D context.

## Silent motion evidence

`evidence/motion.webm` is a single VP9 video track, 1280 × 800, 24 fps, 720 frames, exactly 30 seconds. It begins at world instant **2026-12-28T01:22:00Z**. The patched blade travels from the lower left to the upper right as the sack rises. The clip covers two simulated minutes at **4×**, ending just before the 01:24:00 after view. The last sampled instant is 01:23:59.833Z.

This is a time-aligned offline render. The final encode ran from 2026-12-28T02:26:50.977Z to 02:27:11.828Z on the machine. Encoding speed does not control playback. The capture script bundles the unmodified entry and studio runtime in memory. One headless browser mounts the scene with full motion, asks `buildWorld` for a snapshot at the initial time plus `floor(i × 4000 / 24)` milliseconds for frame `i`, and draws it through the public scene interface. WebCodecs encodes the canvas alone. The local writer assigns one presentation interval per frame and indexes keyframes for seeking. No overlays, controls, recorded screen or audio are included.

```sh
node scenes/e01/capture.mjs --verify
node scenes/e01/capture.mjs --probe
node scenes/e01/capture.mjs
```

These optional commands use the same Playwright setup and need no preview server. The first checks the saved movie. The second is a twelve-frame test in memory. The third replaces the movie after successful encoding and validation. Chromium must support VP9 WebCodecs encoding for the latter two. The saved file passed a separate decode, duration and dimensions check. At frames 0, 360 and 719, mean absolute RGB errors against direct draws were 2.006, 1.736 and 1.954 on a 0–255 scale. Compression is lossy.

SHA-256 of the submitted movie is `93aff12ac4013ddd0b50d02973f226bfe72adf9b2932fd3ff8ce96a6b9be73fa`.

## Credits

Original composition, place, figures, architecture, textures and movement generated in JavaScript for Living Paintings, Edition 01. The study was John Atkinson Grimshaw’s *Shipping on the Clyde*, image 03 on the private Romantic nocturnes board. Its fine silhouettes and wet reflections informed the mark making. No study image, third-party art, external font, soundtrack or downloaded texture is embedded.

The supplied Living Timeline engine is distributed under its MIT license in the studio. The studio provides the runtime, preview and esbuild. Playwright and Chromium were used only for testing and evidence. The single-track WebM writer is local source.

