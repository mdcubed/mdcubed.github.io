# MD³ Group website

The site is written as Markdown files in `content/`. A small Python script turns
them into the HTML in `site/`, which GitHub Pages publishes on every push to `main`.

## Editing the site

| To change… | Edit |
|---|---|
| Home page text | `content/home.md` |
| A research theme | `content/research/<theme>.md` |
| A group member | `content/people/<name>.md` |
| Alumni | the `alumni:` list at the top of `content/people.md` |
| Publications | `content/publications.yml` |
| Citation numbers | the `metrics:` block at the top of `content/publications.md` |
| News | add a file to `content/news/` |
| Join / Contact pages | `content/join.md`, `content/contact.md` |
| Group name, nickname (“Computational Pharmacology”), email, menu, footer | `content/site.yml` |

Each Markdown file starts with a short settings block between two `---` lines
(title, order, photo…), followed by ordinary Markdown text.

### Add a group member

1. Put a portrait in `assets/people/` (any shape; it is cropped to 4:5, about 800 px is plenty).
2. Copy an existing file in `content/people/` and change it:

```markdown
---
name: Ada Lovelace
role: PhD Student
order: 3                        # position on the page
photo: ada-lovelace.jpg         # file in assets/people/
theme: mechanism-to-prediction  # file name of a research theme (optional)
linkedin: https://…             # optional
github: https://github.com/…    # optional
---

Short biography.

## Title of the project

Description of the project. Everything under the `##` heading is shown
in the "research" column.
```

When someone leaves, delete their file and add an entry (including their `photo:` in `assets/people/`) to `alumni:` in `content/people.md`.

### Add a research theme

Copy a file in `content/research/`. `summary` is the short text used on the home
page card. A Markdown quote (`> …`) is shown as a gold-ruled note, used for
“Building on published results”.

### Add a publication

Copy an entry in `content/publications.yml`. The list is sorted by year
automatically, and the three newest appear on the home page. Use
`type: preprint` for preprints. Author names listed under `highlight_authors`
in `content/publications.md` are shown in bold.

### Add a news item

Copy `content/news/_template.md` to e.g. `content/news/2026-12-01-new-paper.md`,
then set `title` and `date`. Files starting with `_` are ignored. The latest
three items also appear on the home page. To add a photo, put it in
`assets/news/` and write `![Description](assets/news/photo.jpg)` in the text.

### Add a new page

Create `content/<name>.md` with a `title`, and add `<name>` to `nav:` in
`content/site.yml`. To make a link look like a button, write
`[Text](https://…){.button}`.

## Preview and build

One-time setup:

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

Then:

```sh
.venv/bin/python scripts/build.py --serve   # build and preview at http://localhost:8000
```

Re-run the command after each change. Without `--serve` it only builds.
`site/` is generated — do not edit it by hand.

## Design

Colours and type follow the group's design reference (navy, gold and cream;
Trebuchet MS headings, Arial body; no web fonts). All colours are variables at
the top of `assets/style.css`. Page layouts are in `templates/`.

There are two themes, dark (cream and gold on navy) and light (navy text with
blue accents on cream). Light is the default; visitors can switch with the button in the header,
and the choice is remembered in their browser. The default is set at the top
of `templates/base.html`. Only
the footer stays navy in both.

Recurring elements: the cream→bronze ramp strip at the top of every page, the
eyebrow (short gold rule plus uppercase label), cards with a gold top border, a
gold left rule for notes, and one fully outlined gold box for the contact prompt.

### Binding-pocket movie and scientific figures

- **Movie (home page).** `assets/pocket/` holds a molecular-dynamics movie of
  anhalidine in the 5-HT7 receptor, rendered from the original PyMOL session by
  `scripts/render_pocket_movie.py` (instructions at the top of that file). Only
  carbons, ribbons and background are recoloured to the palette; the other atoms
  keep their element colours. There is one render per theme: the light one is on
  white and blended into the page, and the dark one has a transparent background
  (VP9 WebM, plus HEVC `.mov` for Safari). `pocket.json` holds the simulation
  time, the Asp162 salt-bridge distance and the pocket residues within 4 Å of the
  ligand for every frame; the page shows them under the movie, and the time line
  can be dragged. Title and caption are in `content/home.md` (`movie:`); without
  the movie files the page falls back to `image`.
- **Research animations.** Four simple schematics drawn in `assets/main.js`
  (`sim: ensemble|photoswitch|pocket|fep` in a research theme). They show no
  numbers, because they are illustrations and not data.
- **Header drawings.** Line drawings in `templates/decor/`, chosen with `decor:`
  at the top of a page: `messengers` (serotonin, dopamine, histamine),
  `waterbox`, `receptor` and `contacts`. A page can use `image:` instead.
- **Research figures.** Real PyMOL renders and tool screenshots live in
  `assets/research/` and are attached to a theme with `figure:`, `figure_alt:`,
  `figure_caption:`, and optional `figure_frame: true` in its front matter.
- **Tool visuals.** Official tool logos and molecular renders live in
  `assets/tools/` (supporting `visual_light:`/`visual_dark:` theme pairs or a
  single `visual:` file in `content/home.md`).

### Logo

`assets/logo/` holds the cube mark recoloured to the palette:

| File | Use |
|---|---|
| `md3-mark-dark.svg` | on navy backgrounds (used in the header and footer) |
| `md3-mark-light.svg` | on white or cream backgrounds |
| `md3-mark-blue.svg` | navy and blue, no gold (header of the site's light theme) |
| `md3-mark-solid.svg` | filled cube for any background (used as the favicon) |
| `md3-lockup-horizontal-{dark,light}.svg` | mark with “MD³ Group” and the full name |
| `md3-lockup-stacked-{dark,light}.svg` | mark above the full name |
| `md3-mark-original.svg` | the original blue/red artwork, kept as the source |

They are generated by `scripts/make_logo.py` from the original artwork; change
the colours there and re-run it. Text in the lockups is live text set in
Trebuchet MS — convert it to outlines before sending a lockup to a printer.

## Publishing

Push to `main`. The workflow in `.github/workflows/pages.yml` installs the
requirements, runs the build and deploys `site/` to https://mdcubed.github.io/.
In the repository's **Settings → Pages**, the source must be **GitHub Actions**.

## Sources

- Bibliometrics are a Google Scholar snapshot (21 December 2026). Update the
  values and `as_of` together.
- The publication list follows the PI's supplied list (11 articles, 1 preprint);
  abbreviated author lists and the shared-first-author note are as supplied.
- `assets/cpdse-logo.svg` is the official wide gold CPDSE logo from
  https://cpdse.dk/assets/logo_wide_gold.svg, unmodified.
- `assets/ku-seal-white.svg` is the white University of Copenhagen seal that the
  university uses in its own page footers (`docs/images/footersegl.svg` in
  github.com/ku-kom/bootstrap), unmodified.
- `assets/receptor.webp` is a web-sized copy of the group's receptor render.
