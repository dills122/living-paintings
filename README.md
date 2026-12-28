<p align="center"><a href="https://dills122.github.io/living-paintings/"><img src="scenes/e07/evidence/during.png" width="860" alt="A torch illuminates the exposed ribs of a ship as a crane lifts a plate across the tidal flats."></a></p>

<h1 align="center">Living Paintings</h1>
<p align="center"><strong>Ten places that keep changing while you’re away.</strong></p>
<p align="center"><a href="https://dills122.github.io/living-paintings/"><strong>Visit the gallery</strong></a> · <a href="https://github.com/dills122/living-paintings/releases/latest/download/Living-Paintings-Edition-01.zip">Download offline</a> · <a href="docs/results.md">Read the judging notes</a></p>

In one room, a pendulum reveals the night sky beneath a bed of salt. On the coast, a crane lifts a steel plate out of an old ship. Out in the fields, a mower leaves one patch of grass alone.

Stay for thirty seconds. Come back later and look for evidence of what happened in between.

## Visiting

Every work opens at its artist’s pace. Move the **Speed** slider all the way left for real time (1×), or try one of the faster stops. The painting continues from the moment you chose. **Live** returns to the shared clock. Switching paintings ends your preview.

Use the arrow keys to move through the gallery. When the slider has focus, the same keys adjust the speed. Escape returns to the collection. For offline viewing, extract the full ZIP and open `index.html`. The shipyard uses WebGL 2 and works best with hardware acceleration. The other nine paintings use Canvas 2D.

## Edition 01

Ten artists working in separate Codex chats each studied a different tradition and pitched two ideas. A director selected the ten compositions, integrated the gallery and judged the work within a three-hour game jam. The brief asked whether a returning viewer could tell what happened while they were away. All ten paintings generate their imagery in code.

| Painting | Tradition | Source |
| --- | --- | --- |
| [The Miller’s Red Stitch](https://dills122.github.io/living-paintings/#e01) | Romantic nocturnes | [E01](scenes/e01/) |
| [Where the Snow Stops](https://dills122.github.io/living-paintings/#e02) | Japanese shin-hanga | [E02](scenes/e02/) |
| [The River Keeps Both Roads](https://dills122.github.io/living-paintings/#e03) | Urban Impressionism | [E03](scenes/e03/) |
| [A Ring of Straw](https://dills122.github.io/living-paintings/#e04) | American Precisionism | [E04](scenes/e04/) |
| [The Last Sleeve](https://dills122.github.io/living-paintings/#e05) | Domestic Intimism | [E05](scenes/e05/) |
| [The Bite in the Ring](https://dills122.github.io/living-paintings/#e06) | Northern Renaissance | [E06](scenes/e06/) |
| [Daylight by the Ton](https://dills122.github.io/living-paintings/#e07) | Industrial Romanticism | [E07](scenes/e07/) |
| [The Sea Keeps the Shape](https://dills122.github.io/living-paintings/#e08) | Nordic Symbolism | [E08](scenes/e08/) |
| [Where the Lapwing Rose](https://dills122.github.io/living-paintings/#e09) | Tonalism | [E09](scenes/e09/) |
| [The Floor Keeps Midnight](https://dills122.github.io/living-paintings/#e10) | Dreamlike Symbolism | [E10](scenes/e10/) |

[Original judged gallery](https://dills122.github.io/living-paintings/original/) · [Original offline edition](https://github.com/dills122/living-paintings/releases/latest/download/Living-Paintings-Edition-01-alpha1.zip) · [All ten 30-second recordings](https://github.com/dills122/living-paintings/releases/latest/download/Living-Paintings-Motion.zip)

The competition ran on [Living Timeline](https://github.com/dills122/living-timeline) 0.3.0-alpha.1. After judging, all ten artists tested 0.3.0-alpha.3 and chose speed presets. The current gallery uses [Ordinary Hours 0.3.0-alpha.4](https://www.npmjs.com/package/ordinary-hours/v/0.3.0-alpha.4) and keeps the same seeds, clocks and browser saves. Each painting retains up to four recent checkpoints when storage is available. Speed previews use a separate copy of the world. No account or server-side save is needed.

## Build and verify

Use Node.js 22.23.3, npm and Python 3 from the repository root.

```sh
npm ci
npm run check
npm run build
```

Open `exhibition/index.html`. The [Pages workflow](.github/workflows/pages.yml) runs the checks, builds the gallery with extra starting checkpoints and publishes both editions. The standard build is faster for local development.

| Command | Purpose |
| --- | --- |
| `npm run build:release` | Include a world checkpoint every two weeks for the first year |
| `npm run build:original` | Build the judged gallery in `original/exhibition/` |
| `npm run preview -- e07` | Open a local studio server with the live clock and three dated views |
| `npm run replay -- e07` | Compare uninterrupted playback with fresh reads and rewind |
| `npm run preview:original -- e07` | Use the original studio for comparison |

Substitute any scene ID from `e01` to `e10`. The source folders include the original artist notes, credits, tests and dated stills. To restore the optional video files referenced by the notes, extract the recordings ZIP at the repository root.

The upgrade is assembled under `runs/engine-upgrade/studio/` from the submitted scenes, the [public viewer](upgrade/gallery/), the [checkpoint runtime](upgrade/jam/), and the [artists’ presets and tests](upgrade/proofs/). The runtime imports the pinned npm package. Its browser distribution supplies the original scene import paths in the staged copy. The exhibition bundles all code and includes the engine’s MIT license in `credits.txt`. The judged build still uses the archived [alpha.1 engine](engine/).

To check an engine upgrade, run `npm ci` and `npm run build` in two separate checkouts, then run `node upgrade/compare-studios.js /path/to/previous-checkout` from the candidate. This optional test compares all events, daily snapshots and saves over 365 days of wall time at each painting’s live speed. It also loads saves in both directions at review times, every two weeks and at the end of the year.
