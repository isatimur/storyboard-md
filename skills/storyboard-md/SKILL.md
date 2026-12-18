---
name: storyboard-md
description: Turn a shot list, script beats or a scene description into print-ready storyboard sheets (A4 or US Letter landscape) with frames at 16:9, 2.39:1, 9:16, 1:1 or 4:3, shot sizes, camera-move arrows, durations, dialogue, sound and a running time. One HTML file the user prints or saves as PDF. Use when the user wants a storyboard, shot list sheet, animatic board or frame boards for a film, ad, music video, explainer or vertical social video.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/storyboard-md/
  repository: https://github.com/isatimur/storyboard-md
---

# storyboard-md

Turn the user's shot list into storyboard sheets. Each shot gets a frame, a shot number, a size, a camera move drawn as an arrow, a duration, and notes for action, dialogue and sound. The output is one HTML file. The user opens it and prints it, or saves it as PDF. Frames without an image show a flat placeholder scene chosen from the shot size and the action text; set `"art": "none"` for empty frames to sketch in.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/storyboard-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/storyboard-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/storyboard-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/storyboard-md.mjs`.

## Rules

- **Never invent the story.** Use the beats, names, lines and timings the user gives. If the user gives a script or a brief with no shots, split it into shots and show the list for approval before you render.
- **Keep the user's words.** Trim long text to fit the limits. Do not add dialogue, brand names or claims.
- **Never invent a duration.** Leave `duration` out when the user gives none. Ask once whether they want timings.
- **Keep the user's files.** Do not overwrite or delete their notes, JSON or images.
- Write the sheets in the user's language. Set `lang` so Arabic, Hebrew, Persian and Urdu read right to left. The small labels (Director, Page, Action) stay in English.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- The project title. Optional: client, director, version, date.
- The shots: for each one the action, and ideally the size, the camera move, the length in seconds, the dialogue and the sound.
- The frame format: 16:9 (default), 2.39:1 (cinema), 9:16 (vertical social), 1:1 (square) or 4:3.
- Where the frames will come from: placeholder scenes (default), empty boxes to sketch in (`"art": "none"`), or image files.

If the user says "no questions", take the defaults: format 16:9, layout `grid`, six frames per page, paper A4, theme `classic`, placeholder art. Say which defaults you took. Work out size and move from the action only when it is obvious (a "close on her hands" is `CU`); otherwise leave them out.

### 2. Write the JSON

Write `storyboard.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md). The shot sizes and camera moves are in [references/vocabulary.md](references/vocabulary.md).

```json
{
  "title": "Morning Ritual · 30s spot",
  "client": "Lantern Street Coffee",
  "director": "Ines Calloway",
  "version": "v3",
  "format": "16:9",
  "layout": "grid",
  "perPage": 6,
  "theme": "clean",
  "shots": [
    { "scene": 1, "shot": "1A", "size": "WS", "move": "dolly-in", "duration": 4,
      "action": "Dawn on a quiet high street. A shutter rolls up.", "sound": "Distant birds." },
    { "scene": 1, "shot": "1B", "size": "CU", "move": "static", "duration": 3,
      "action": "Hands tamp fresh grounds into a portafilter.", "dialogue": "Usual?" }
  ]
}
```

Use `layout: "grid"` for many small frames (2 to 9 per page). Use `layout: "rows"` when each shot has long notes: the frame sits on the left and the notes on the right. For `image`, give a path relative to the JSON file, an `https://` URL, or a base64 image data URL.

### 3. Validate

```bash
node "ENGINE" validate storyboard.json
```

Fix every error and run it again. Read the warnings too: they name shots with no action text, or with no duration.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render page one in three themes that suit the project, and ask the user to pick. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview storyboard.json --themes classic,clean,noir --out storyboard-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render storyboard.json --theme clean --out storyboard.html
```

Open `storyboard.html`. To print: landscape, margins "None", "Background graphics" on, scale 100%.

`node "ENGINE" pdf storyboard.html --out storyboard.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Options to change the look without editing the JSON: `--paper letter`, `--format 9:16`, `--layout rows`, `--per-page 4`.

## Report back

Tell the user the output path, the theme, the paper, the number of pages, the total running time, and any warnings. Keep it short.

## Troubleshooting

- **The frames look small.** Use fewer frames per page (`--per-page 4`), or switch from `grid` to `rows` for wide formats.
- **The note text looks small.** A shot has long notes, so the text shrank to fit its box. Shorten the notes or use fewer frames per page.
- **An image does not show.** Check the path. A relative path is read from the folder of the JSON file. The `render` command prints a warning for a missing file.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None", scale to 100%, and the paper to landscape.

## Related skills

When the job grows past storyboard-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/storyboard-md.

- `screenplay-md`, when the scenes need a formatted screenplay: `/plugin install screenplay-md@artifacts`
- `comic-md`, when the panels should be a comic: `/plugin install comic-md@artifacts`
- `paper-md`, when the team needs blank storyboard pages: `/plugin install paper-md@artifacts`

From other collections:

- `hyperframes` from heygen-com/hyperframes, when the storyboard becomes a rendered video: `npx skills add heygen-com/hyperframes --skill hyperframes`
