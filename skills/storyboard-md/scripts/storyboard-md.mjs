#!/usr/bin/env node
// storyboard-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderBoard, renderPreview, resolve } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { ART_MODES, FORMAT_IDS, LAYOUTS, PER_PAGE, SIZE_IDS, MOVE_IDS } from './lib/vocab.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `storyboard-md ${VERSION}: a shot list to print-ready storyboard sheets

Usage:
  storyboard-md validate <board.json>
  storyboard-md render   <board.json> [--theme <id>] [--paper a4|letter] [--format 16:9] [--layout grid|rows]
                                      [--per-page 2-9] [--art auto|none]
                                      [--out board.html]
  storyboard-md preview  <board.json> [--themes a,b,c] [--paper a4|letter] [--out previews.html]
  storyboard-md pdf      <board.html> [--out board.pdf]      (needs Playwright)
  storyboard-md themes
  storyboard-md help | --version

Themes:  ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:   ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER}), always landscape
Formats: ${FORMAT_IDS.join(', ')}
Sizes:   ${SIZE_IDS.join(', ')}
Moves:   ${MOVE_IDS.join(', ')}
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the storyboard JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

/** Image paths in the JSON are relative to the JSON file. Point them at the HTML file instead. */
function rebaseImages(doc, jsonFile, outFile) {
  const from = path.dirname(path.resolve(jsonFile));
  const to = path.dirname(path.resolve(outFile));
  const shots = doc.shots.map((s) => {
    if (typeof s.image !== 'string' || /^(https?:|data:)/i.test(s.image)) return s;
    const abs = path.resolve(from, s.image);
    if (!fs.existsSync(abs)) process.stderr.write(`warning: image not found: ${s.image} (looked in ${from})\n`);
    return { ...s, image: path.relative(to, abs).split(path.sep).map(encodeURIComponent).join('/') };
  });
  return { ...doc, shots };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: shots.json -> shots.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function perPage(value) {
  if (value === undefined) return undefined;
  const n = Number(value);
  if (!Number.isInteger(n) || n < PER_PAGE.min || n > PER_PAGE.max) throw new UsageError(`--per-page needs a whole number from ${PER_PAGE.min} to ${PER_PAGE.max}`);
  return n;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const doc = checked(file);
      const r = resolve(doc, {});
      process.stdout.write(`ok: ${file} is valid (${doc.shots.length} shots, ${r.pages.length} page${r.pages.length === 1 ? '' : 's'} at ${r.perPage} per page)\n`);
      return;
    }
    case 'render': {
      const doc = checked(file);
      const opts = {
        theme: option(args.theme, THEME_IDS, 'theme'),
        paper: option(args.paper, PAPER_IDS, 'paper'),
        format: option(args.format, FORMAT_IDS, 'format'),
        layout: option(args.layout, LAYOUTS, 'layout'),
        perPage: perPage(args['per-page']),
        art: option(args.art, ART_MODES, 'art'),
        webfonts,
      };
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      const html = renderBoard(rebaseImages(doc, file, out), opts);
      write(out, html);
      const r = resolve(doc, opts);
      process.stdout.write(`wrote ${out}: theme ${opts.theme || doc.theme || DEFAULT_THEME}, ${PAPERS[PAPER_IDS.includes(opts.paper) ? opts.paper : doc.paper || DEFAULT_PAPER].label}, ${r.pages.length} page${r.pages.length === 1 ? '' : 's'}\n`);
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const opts = { themes, paper: option(args.paper, PAPER_IDS, 'paper'), webfonts };
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(rebaseImages(doc, file, out), opts));
      process.stdout.write(`wrote ${out}: page 1 in ${themes.length} theme${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
