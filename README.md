# storyboard-md

[![CI](https://github.com/isatimur/storyboard-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/storyboard-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/storyboard-md)](https://github.com/isatimur/storyboard-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/storyboard-md/)

Turn a shot list into storyboard sheets for film, ads and animation.

![A storyboard sheet in the clean theme: six 16:9 frames with orange camera arrows, shot sizes, durations and a running total](site/shots/ex-cafe-ad.jpg)

storyboard-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/storyboard-md/

## What it does

- Turns a shot list into a small JSON file, and the JSON into print-ready sheets: A4 or US Letter, landscape.
- Frames at 16:9, 2.39:1, 9:16, 1:1 or 4:3. Two to nine frames per page, as a grid or as rows with the notes beside each frame.
- Each shot has a scene and shot number, a size (WS, MS, CU and more), a camera move drawn as an arrow (pan, tilt, dolly, track, zoom, crane, arc, handheld), a duration, action, dialogue and sound.
- Frames hold an image, or a flat placeholder scene drawn from the shot size and the action text (`"art": "none"` leaves them empty for sketching). The sheet keeps a running total of the time.
- A title block with project, client, director, version, date and "Page x of y".
- Five themes, each with its own type and layout. Escapes all user text. Right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/storyboard-md
/plugin install storyboard-md@storyboard-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/storyboard-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/storyboard-md render storyboard.json --out storyboard.html
```

## Ask your agent

> Storyboard a 30-second ad for a corner café. Eight shots, 16:9. A cyclist stops for a coffee at dawn.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show page one in three themes, so you can pick one.
5. Render the sheets and open them for you to print.

The skill never invents dialogue, names or timings.

## Themes

| | |
| --- | --- |
| ![Classic theme: a studio production sheet with a boxed title block and red arrows](site/shots/theme-classic.jpg) **classic**: studio production sheet | ![Pencil theme: an animator's board with hand lettering and blue-pencil guides](site/shots/theme-pencil.jpg) **pencil**: animation board |
| ![Clean theme: an agency board with soft frames and teal labels](site/shots/theme-clean.jpg) **clean**: agency board | ![Noir theme: a film board on black with brass numerals and amber arrows](site/shots/theme-noir.jpg) **noir**: film board on black |
| ![Social theme: a vertical-video board with pink, lemon and aqua pills](site/shots/theme-social.jpg) **social**: vertical-video board | |

More in [skills/storyboard-md/references/themes.md](skills/storyboard-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/storyboard-md.mjs <command>`. Without a clone, use `npx github:isatimur/storyboard-md <command>`.

```text
storyboard-md validate <board.json>
storyboard-md render   <board.json> [--theme classic|pencil|clean|noir|social] [--paper a4|letter]
                                    [--format 16:9|2.39:1|9:16|1:1|4:3] [--layout grid|rows]
                                    [--per-page 2-9] [--out board.html]
storyboard-md preview  <board.json> [--themes a,b,c] [--out previews.html]
storyboard-md pdf      <board.html> [--out board.pdf]    # only when Playwright is installed
storyboard-md themes
```

The input format is in [skills/storyboard-md/references/schema.md](skills/storyboard-md/references/schema.md) and [schema/storyboard-md.schema.json](schema/storyboard-md.schema.json). Shot sizes and camera moves are in [skills/storyboard-md/references/vocabulary.md](skills/storyboard-md/references/vocabulary.md). The five examples in [examples/](examples/) are fictional: a café ad, a short-film opening, a product unboxing, an animated explainer and a music video.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on its expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
