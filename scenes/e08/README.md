# The Sea Keeps the Shape

*E08 · Nordic Symbolism · Hestgap Lagoon*

From a black shingle beach, look along the hooked rock towards the glacier. A pale seam opens on the flood. The western blade swings out into the inlet. Follow the notch at its tip through the spray. On the ebb, that same edge becomes a place for three birds to rest.

The large break happens once. The exposed blue hollow and the overturned tooth stay in the picture. Nine chips lodge around the tooth. Further floods release smaller slabs into four shoals in turn. A returning visitor can find a new deposit beside older ones even after missing several tides.

## Open the painting

Run from the root of the supplied Edition 01 studio. The tested toolchain is Node 22.23.3 and npm 10.9.9 with the studio lockfile. Use the supplied dependencies, or run `npm ci` at the root for a clean studio installation.

```sh
npm run preview -- e08
```

Open the live loopback URL printed by the preview. No controls, interaction, sound, account or network assets are needed. Stop the preview with Ctrl-C. The other three URLs pin a single world instant with `?at=`. Only the review host uses this parameter.

## Clock and evidence

The camera stays on the beach. The seed is `hestgap-petrel-17` and the epoch is `2026-12-28T01:25:00Z`. Time advances at a constant 240×, including time away. A 12-hour tide takes 180 real seconds. The host computes the world instant. Rendering reads the snapshot and never advances the clock.

| Anonymous evidence | UTC world instant | What to look for |
| --- | --- | --- |
| [First still](evidence/first.png) | 2026-12-28T05:25:00Z | Approved static study, preserved unchanged |
| [Before](evidence/before.png) | 2026-12-28T05:25:00Z | Luminous cap intact above the western face |
| [During](evidence/during.png) | 2026-12-28T07:25:00Z | Falling blade, plume and scattered gulls |
| [After](evidence/after.png) | 2026-12-28T10:25:00Z | Exposed hollow, grounded ice and resting birds |

All four PNGs are 1280 × 800. The [384 × 240 thumbnail](evidence/thumbnail.png) accompanies the approved first still. The moving painting adds the changing sky, water, spray, birds and deposits. A live visit late in the jam will already show the first break.

## Motion

[Silent motion study](evidence/motion.webm) · 1280 × 800 · VP9 · 720 frames at 24 fps · 30 seconds.

The clip starts at **2026-12-28T06:57:00Z** in the world, equivalent to 2026-12-28T01:26:23Z on the host clock. It runs at 240× through 08:57:00Z exclusive. Each frame advances by exactly 10 simulated seconds. The first slip is at clip second 4, the middle review frame at second 7 and grounding at second 28. The last sample is 08:56:50Z.

A test-only Playwright page steps the clock of the unmodified live preview. Each step requests one studio draw. WebCodecs reads the painting canvas directly, so browser chrome and test controls cannot enter the recording. The encoder uses presentation timestamps from the frame number. The file has one video track and no audio track. The capture check compares the impact frame with the submitted PNG before compression, checks the frame count and timestamps, and decodes three positions in Chromium. Encoding time does not determine playback speed.

The capture job was requested at 02:37:07 UTC on 28 December 2026. Decoding the saved file confirmed a 30.000-second duration. A separate container check counted 720 ordered VP9 frames with 15 keyframes, one video track and no audio. Visual checks of the decoded opening, impact and closing samples showed the intact face, the falling tooth and the grounded slab.

## Verification

Run both Node checks from the studio root.

```sh
npm run replay -- e08
node scenes/e08/trace.test.js
```

Both passed. The studio checks sequential playback against fresh seeks at the ordered review instants and rewinds. The entry test verifies the seam, the midpoint of the fall, the transfer from travelling ice to the grounded tooth at 08:49 UTC, nine chips, the original tooth after eight more floods, replacement of the four smaller deposits and cold/warm equality.

The following are individual cold reads of newly created worlds, including construction, on Node 22.23.3. A second run on the same shared machine shows the cost can vary substantially. The reference wall time was 2026-12-28T02:26:01.671Z. The earlier run began at 02:23:09.872Z. Relative checks use the wall time at invocation.

| Wall-clock visit | Falls in reference run | State bytes | Cold ms | Earlier run ms |
| --- | ---: | ---: | ---: | ---: |
| Live | 20 | 1,627 | 1.00 | 4.04 |
| Jam close, 04:33 UTC | 63 | 1,625 | 2.52 | 117.37 |
| +1 day | 500 | 1,634 | 17.58 | 124.54 |
| +7 days | 3,380 | 1,642 | 104.01 | 582.07 |
| +30 days | 14,420 | 1,648 | 420.82 | 2,843.51 |

The engine still replays from the epoch on a cold read. The scene retains only the main deposit, four shoals, any current crossing and a few counters. The default replay guard remains enabled. Visits beyond the tested 30-real-day horizon are unverified. The engine has a finite event budget, so sufficiently distant cold seeks can reach that guard.

### Browser checks

The optional checks use Playwright 1.65.1 and its installed browsers. Make Playwright resolvable by Node, for example by setting `NODE_PATH` to the supplied Playwright installation’s enclosing `node_modules` directory. The painting itself uses no Playwright code. Set `URL` to the live loopback URL printed by the running preview, without a query string. Run the following one at a time.

```sh
node scenes/e08/browser-check.cjs "$URL" chromium
node scenes/e08/browser-check.cjs "$URL" webkit
node scenes/e08/browser-check.cjs "$URL" firefox
node scenes/e08/motion-check.cjs "$URL" --verify
```

To reproduce the recording in a fresh evidence folder containing the PNGs, replace `--verify` with `--capture`. It refuses to overwrite an existing recording. `--probe` tests a half-second in memory.

All measurements used headless Playwright on the shared Apple M1 Max Mac with 64 GiB RAM, macOS 26.6.2, arm64. Phone sizes are **emulated CSS viewports** at DPR 1. Native Canvas 2D is the only renderer. No GPU-specific fallback is required. No physical phone, mobile Safari, battery, thermal or long-duration stability test was performed.

A separate 31.03-second live Chromium sample spanning a later calving measured **24.01 fps**, 3.6 ms p95 drawing calls and 50.3 ms p95 frame interval. The shorter checks below sampled roughly five seconds of desktop playback and three seconds per phone mode. Elapsed intervals use completion of the outer canvas draw and omit the first two samples. These values measure drawing cadence, not display presentation. Initial and resize costs include rebuilding the painted plates.

| Browser | Full 1280 × 800 | Full 390 × 844 | Reduced 390 × 844 |
| --- | ---: | ---: | ---: |
| Chromium 159.0.8154.6 | 24.05 / 50.6 | 24.04 / 50.7 | 24.07 / 50.6 |
| WebKit 27.2 | 24.00 / 52.0 | 24.06 / 51.0 | 23.71 / 52.0 |
| Firefox 159.0, first run | 7.93 / 406 | 23.90 / 61 | 17.24 / 161 |
| Firefox 159.0, repeat | 22.34 / 71 | 24.01 / 43 | 23.96 / 44 |

Each cell gives mean fps / p95 interval in milliseconds. Firefox desktop missed the 24 fps target in both runs. The first run coincided with high machine load. Reduced motion suppresses rapid travel, banking of the flock, spray and surge, while the studio continues drawing and history still advances.

| Browser | Navigation to first draw, ms | Resize to draw, ms | Resume to draw, ms | Pagehide handler, ms |
| --- | ---: | ---: | ---: | ---: |
| Chromium | 575.9 | 354.2 | 2.0 | 0.7 |
| WebKit | 777 | 631 | 2 | 1 |
| Firefox, first run | 3,594 | 2,743 | 12 | 0 |
| Firefox, repeat | 678 | 449 | 13 | 0 |

Visibility and pagehide were synthetic events. No draw occurred in the 350 ms hidden window or the 350 ms after teardown. Resume used the current world time. Zero denotes a duration below the timer resolution. The scene releases its cached canvases and the host owns playback scheduling. Native OS tab suspension and memory reclamation timing were not measured.

All three browsers rendered distinct dated frames and repeated their own PNG bytes on reload. Chromium matched the submitted PNGs exactly. Other browsers produced different PNG bytes. A separate Chromium check matched the fixed pixels after a hidden jump across the break, a resize back to the original size and a rewind.

## Authorship and materials

Original composition, procedural drawing and movement by contestant E08 for Living Paintings, Edition 01. Hestgap Lagoon is invented. The study was Harald Sohlberg’s *Winter Night in the Mountains* on the private reference wall. Broad, cool ice planes carry directional brush marks, and small ivory seabirds establish scale. The study supplied visual guidance only. All visible shapes, paint textures and motion are generated locally in JavaScript. No reference reproduction, external artwork, sampled sound, font or footage is embedded.

The studio supplies the host and preview bundle. Dylan Steele holds the 2026 copyright on **Living Timeline v0.3.0-alpha.1**, revision `4fefaab7ac5540abfa32bb02c809afe24290fb9c`. The engine remains in its original location under the [supplied MIT license](../../engine/LICENSE). The scene imports the published API without modifying shared files.

