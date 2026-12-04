# Storyboard JSON

One storyboard is one JSON object with a list of shots. The JSON Schema is in [../schema.json](../schema.json).

## Project fields

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 120 characters | The project name, in the title block. |
| `shots` | yes | list | 1 to 200 shots | The shots, in order. See below. |
| `client` | no | text | 80 | The client or series, under the title. |
| `director` | no | text | 80 | Shown in the title block. |
| `version` | no | text | 24 | For example `v3` or `Draft 2`. |
| `date` | no | text | 40 | Shown as written. |
| `format` | no | `16:9`, `2.39:1`, `9:16`, `1:1` or `4:3` | | The aspect ratio of every frame. Default `16:9`. |
| `layout` | no | `grid` or `rows` | | `grid`: the notes sit under each frame. `rows`: the notes sit beside it. Default `grid`. |
| `perPage` | no | whole number, 2 to 9 | | Frames per page. Default 6 for `grid`, 3 for `rows`, 4 for `9:16`. |
| `guides` | no | true or false | | Rule-of-thirds guides in frames with no image. Default true. |
| `art` | no | `auto` or `none` | `auto` | Frames with no image get a flat placeholder scene drawn in the theme colours, chosen from the shot size and the words in `action` (set, props, figures). `none` leaves them empty. |
| `blanks` | no | true or false | | Fill the empty slots on the last page with blank frames to sketch in. Default false. |
| `theme` | no | `classic`, `pencil`, `clean`, `noir` or `social` | | Default `classic`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Landscape. Default `a4`. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

## Shot fields

Every shot field is optional. A shot with no fields prints an empty frame.

| Field | Type | Limit | What it holds |
| --- | --- | --- | --- |
| `scene` | text or number | 12 characters | The scene. Shown before the shot number. |
| `shot` | text or number | 12 | The shot number, such as `1` or `"2B"`. Default: the position in the list. |
| `size` | one of the codes in [vocabulary.md](vocabulary.md) | | `WS`, `MS`, `CU` and so on. |
| `move` | one of the moves in [vocabulary.md](vocabulary.md) | | Drawn as an arrow on the frame, with a label. `static` draws nothing. |
| `duration` | number | 0 to 3600 seconds | Adds to the running total. Decimals are fine: `2.5`. |
| `action` | text | 400 | What happens on screen. |
| `dialogue` | text | 400 | The spoken lines. |
| `sound` | text | 300 | Sound effects and music. |
| `image` | text | | An `https://` URL, a base64 image data URL, or a path relative to the JSON file that ends in `.png`, `.jpg`, `.gif`, `.webp`, `.avif` or `.svg`. Leave it out for an empty sketch frame. |

A line break inside `action`, `dialogue` or `sound` stays a line break. All text is escaped. HTML in the text shows as text; it never runs.

## What the sheet shows

- A title block: project, client, director, version, date, format, total runtime, and "Page x of y".
- For each shot: scene and shot number, size, duration, the running time at the end of the shot, then the frame and the notes.
- A footer with the frame range, the time on this page, and the running total.
- Pages split every `perPage` shots. The time counts only the shots that have a `duration`.

## Example

```json
{
  "title": "The Last Ferry · Opening",
  "director": "Tomasz Verhoeven",
  "version": "Draft 2",
  "format": "2.39:1",
  "layout": "rows",
  "perPage": 3,
  "theme": "noir",
  "shots": [
    {
      "scene": 1,
      "shot": 3,
      "size": "CU",
      "move": "tilt-up",
      "duration": 6,
      "action": "Her hands fold the timetable into a small square. She looks up.",
      "dialogue": "(low) Late again."
    },
    { "scene": 1, "shot": 4, "size": "OTS", "move": "pan-right", "duration": 4, "image": "frames/04.png", "action": "The ferry noses in. The deck is empty." }
  ]
}
```
