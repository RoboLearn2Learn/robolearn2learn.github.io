# L² — project page

Source for <https://robolearn2learn.github.io/>.
Hand-written static HTML/CSS/JS. No build step, no framework, no external CDN.

## Structure

```
index.html               the whole page
assets/css/site.css      design tokens + every component
assets/js/site.js        hero stage, nav, reveal, ambient clips, player, copy
assets/fonts/            Inter Variable, JetBrains Mono (SIL OFL, self-hosted)
assets/img/              posters, figures, hero-poster.jpg
assets/video/            encoded mp4s
tools/build_assets.py    ffmpeg pipeline + size check + HTML snippets
```

## Editing copy

All text is in `index.html`, in page order. Section markers:

| anchor     | block                     |
|------------|---------------------------|
| `#hero`    | opening film              |
| `#overview`| title, authors, links, abstract, key numbers |
| `#film`    | main film (white, like the abstract; dark bands start at `#play`) |
| `#play`    | 01 autonomous play — short `s01-play.mp4` |
| `#player`  | 02 the player — short `s02-player.mp4` |
| `#coach`   | 03 the coach team — short `s03-coach.mp4` |
| `#sim`     | 04 simulation             |
| `#real`    | 05 real world             |
| `#cite`    | BibTeX                    |

Placeholders appear as `.is-placeholder` blocks. They carry the intended
aspect ratio and the file path in their label, so the skeleton stays honest
about what is still missing.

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

Videos are `preload="none"` with a poster; `site.js` plays them only while
they are on screen. Keep every clip silent except the main film.

The three method shorts (`s01-play`, `s02-player`, `s03-coach`) are rendered
animations whose source lives outside this repository, in `L2L/method/shorts/`
(see its README). They are H.264 1080p60 loops that fade to black at both ends.

## Colour discipline

Three colours, and that is the end of the palette.

- Ink `#0a0a0a` on paper `#ffffff`, with `#f5f5f7` for flat blocks.
- Gold `#bfa173` only for: section index numbers, the nav progress line, the
  superscript 2 in the wordmark, and hover underlines.
- Red `#c8352b` in at most three places on the page: a failure marker in
  comparison media, and the footer dot.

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
