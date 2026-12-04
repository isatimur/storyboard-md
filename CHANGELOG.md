# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Placeholder frame art: frames with no image now show a flat, theme-coloured scene chosen from the shot size and the action text. Set `"art": "none"` to keep frames empty.

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `storyboard-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON shot list, validates it, shows theme previews and renders the sheets.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Print-ready HTML sheets on A4 and US Letter, landscape. Frames at 16:9, 2.39:1, 9:16, 1:1 or 4:3, two to nine per page, as a grid or as rows with the notes beside each frame.
- Per shot: scene and shot number, shot size, camera move drawn as an SVG arrow (pan, tilt, dolly, track, zoom, crane, arc, handheld), duration, action, dialogue and sound.
- Empty frames with rule-of-thirds guides for sketching, an image per frame, and optional blank frames on the last page.
- A title block with project, client, director, version, date and "Page x of y", and a running total of the time.
- Five themes: `classic`, `pencil`, `clean`, `noir` and `social`.
- Five fictional examples: a café ad, a short-film opening, a product unboxing, an animated explainer and a music video.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped, and image sources are limited to http(s) URLs, image data URLs and relative image paths.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/storyboard-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/storyboard-md/releases/tag/v0.1.0
