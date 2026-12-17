# L² — project page

Source for <https://robolearn2learn.github.io/>.
Hand-written static HTML/CSS/JS. No build step, no framework, no external CDN.

## Structure

```
index.html               the whole page
assets/css/site.css      design tokens + every component
assets/js/site.js        hero stage, nav, reveal, playback rule, player, copy
assets/js/simulation.js  interactive simulation charts
assets/hardware/         real-robot gallery (shadow DOM), loops, full clips
assets/fonts/            Inter Variable, JetBrains Mono (SIL OFL, self-hosted)
assets/img/              posters, figures, hero-poster.jpg
assets/video/            encoded mp4s
tools/build_assets.py    ffmpeg pipeline + size check + HTML snippets
```

## Editing copy

All text is in `index.html`, in page order. The page is ordered for a visitor,
not like the paper: the claim, then the evidence, then how it works.

| anchor      | block |
|-------------|-------|
| `#hero`     | opening film |
| `#overview` | title, motto, links (Paper opens `assets/paper/RSS_RoboL2L.pdf`; the other buttons are placeholders) |
| `#idea`     | the claim in two lines, and three numbers, each with its baseline |
| `#film`     | main film (white; dark bands start at `#real`) |
| `#real`     | results 01, real world: per-task table (paper Table II) + hardware gallery |
| `#sim`      | results 02, simulation: learning curves, task outcomes, and the comparison film with its task dial (`assets/js/simulation-dial.js`, `s04-sim.mp4`) |
| `#how`      | the turn from results to method |
| `#play`     | method 01, autonomous play — short `s01-play.mp4` |
| `#player`   | method 02, the player — short `s02-player.mp4` |
| `#coach`    | method 03, the coach team — short `s03-coach.mp4` |
| `#library`  | method 04, the Meta Library: its form, after paper Fig. 6 |
| `#abstract` | the paper's abstract, verbatim |

Method sections are numbered on their own (01–04) so that they agree with the
numbers drawn inside the method shorts. A section with `data-nav="…"` lights
that nav link instead of its own id.

The Meta Library is always shown by its form (a roadmap, tactics attached to
its steps), never by its size: no entry counts, group letters or entry ids, on
the page or in the films.

Numbers on the page and where they come from (`paper/sections/experiments.tex`):
2.5× = tasks learned within two rounds, 43 vs 17 of 90 (23 vs 9 on LIBERO,
20 vs 8 on RoboTwin 2.0); 13/13 vs 10/13 real tasks; 1.2 retries per task
(16 over 13 tasks) vs 3.2 for the baseline on the 10 tasks it solved.

The nav stays off screen while the opening film and its title hold the frame,
and slides in once the page has scrolled past them. The hero poster is frame 0
of the film and is preloaded, so the first paint is the picture.

On a fresh load the opening film also holds the page: `<head>` sets
`.hero-wait` on the root, the scroll cue is replaced by "Loading the film",
and wheel, touch, scroll keys and anchor jumps are refused until the film can
play (`canplay` in `site.js`, or an error, or a 20 s backstop timer). Nothing
of the hold applies to the stacked layout (≤ 700 px wide, ≤ 520 px tall, or
reduced motion), to deep links, or to a restored scroll position. The film
itself is `assets/video/hero.mp4` (1080p30, 5.6 MB) on wide screens and
`assets/video/hero-720.mp4` (720p30, 2.7 MB) elsewhere, both cut from
`E:/l2_hero_v1/hero_v1_master_1080p60.mp4`.

## Swapping in media

```powershell
python tools/build_assets.py --check
```

reports current sizes against the GitHub Pages limits (100 MB per file,
~1 GB per repository). Then:

```powershell
python tools/build_assets.py hero s05
```

encodes `assets/video/<name>.mp4` plus a poster into `assets/img/`, and prints
the exact tag to paste. Point `SPECS` in the script at new source files — the
raw footage (2–11 GB per clip) lives outside this repository on purpose.

### One playback rule

Every video below the hero behaves the same way: `preload="none"` with a
poster, fetched when it comes within a viewport of the screen, muted, playing
while it is in view and paused when it is not. Once the viewer pauses a clip it
stays paused. `site.js` applies this to every `<video>` in `<main>`;
`assets/hardware/gallery.js` applies the same rule to its twelve loops, which
are not requested at all until the gallery is near, and the simulation film
(`<l2-dial>`, its own shadow DOM) plays in view and pauses out of view too. The main film is marked
`data-once`: it does not loop, and waits for the viewer after it ends. The
simulation charts sweep their rounds once on first entry and settle on round
two. With `prefers-reduced-motion`, nothing starts by itself.

Every clip on the page is silent. The main film's master has a sound track;
the web copy is encoded without it (`data-silent` hides the mute button).

The three method shorts (`s01-play`, `s02-player`, `s03-coach`) are rendered
animations whose source lives outside this repository, in `L2L/method/shorts/`
(see its README). They are H.264 1080p60 loops that fade to black at both ends.

The main film is the edit in `E:/full_video/full_video.mp4` with the method
film (`L2L/method/method_cover.html`) spliced in at 63.6 s for 125 s. To update
the method segment, re-render it at the same length and splice it at the same
frames (1908 to 5658 at 30 fps); the sound track is not affected.

## Colour discipline

Three colours, and that is the end of the palette.

- Ink `#0a0a0a` on paper `#ffffff`, with `#f5f5f7` for flat blocks.
- Gold `#bfa173` only for: section index numbers, the nav progress line, the
  superscript 2 in the wordmark, hover underlines, the guided agent in the
  results table, and the Meta Library figure.
- Red `#c8352b` only for failure: the "unsolved" marks in the results table,
  and the footer dot.

Dark bands (`.band--dark`) are `#050506`, the same black as the opening film.
They invert automatically through CSS variables — do not write dark-specific
component styles.

## Deploy

`main` is the site root. GitHub Pages is set to *Deploy from a branch →
main / (root)*. Push and it is live in under a minute. `.nojekyll` must stay:
it stops Jekyll from touching the tree.

## Local preview

```powershell
python -m http.server 8000
```

then open <http://localhost:8000>.
