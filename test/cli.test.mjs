// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/storyboard-md/scripts/storyboard-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'storyboard-md.mjs');
const ENGINE = path.join(root, 'skills', 'storyboard-md', 'scripts', 'storyboard-md.mjs');
const example = path.join(root, 'examples', 'cafe-ad.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'storyboard-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const mini = { title: 'T', shots: [{ action: 'A', duration: 2 }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /classic, pencil, clean, noir, social/);
  assert.match(r.stdout, /pan-left/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid \(8 shots, 2 pages at 6 per page\)/);
  const bad = run(['validate', write('bad.json', { title: '', theme: 'neon', extra: 1, shots: [{ move: 'spin' }] })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  assert.match(bad.stderr, /shots\[0\]: "move" is "spin"/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(mini))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate prints warnings and still exits 0', () => {
  const r = run(['validate', write('warn.json', { title: 'T', shots: [{ duration: 2 }, {}] })]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: .*no "duration"/);
});

test('render writes the HTML file; theme, paper and layout flags apply', () => {
  const out = path.join(tmp, 'out', 'board.html');
  const r = run(['render', example, '--theme', 'noir', '--paper', 'letter', '--layout', 'rows', '--per-page', '3', '--format', '2.39:1', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme noir, US Letter landscape, 3 pages/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-noir"/);
  assert.match(html, /@page\{size:279\.4mm 215\.9mm/);
  assert.match(html, /class="cell row"/);
  assert.equal((html.match(/<section class="sheet /g) || []).length, 3);
});

test('render defaults the output next to the input file, with the document theme', () => {
  const input = write('note.json', { ...mini, theme: 'pencil' });
  const r = run(['render', input]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /theme pencil, A4 landscape, 1 page\n/);
  assert.match(fs.readFileSync(path.join(tmp, 'note.html'), 'utf8'), /theme-pencil/);
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('render points relative images at the HTML file, and warns about missing ones', () => {
  write('pics/frame one.png', 'x');
  const input = write('boards/b.json', { title: 'T', shots: [{ action: 'A', image: '../pics/frame one.png' }, { action: 'B', image: 'gone.png' }, { action: 'C', image: 'https://example.com/c.jpg' }] });
  const out = path.join(tmp, 'html', 'deep', 'b.html');
  const r = run(['render', input, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /image not found: gone\.png/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /src="\.\.\/\.\.\/pics\/frame%20one\.png"/);
  assert.match(html, /src="\.\.\/\.\.\/boards\/gone\.png"/);
  assert.match(html, /src="https:\/\/example\.com\/c\.jpg"/);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'clean,noir,social', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /page 1 in 3 themes \(clean, noir, social\)/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="preview"/g) || []).length, 3);
  assert.equal(run(['preview', example, '--themes', 'clean,neon']).status, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--paper', 'a6']).status, 2);
  assert.equal(run(['render', example, '--format', '21:9']).status, 2);
  assert.equal(run(['render', example, '--layout', 'cards']).status, 2);
  assert.equal(run(['render', example, '--per-page', '12']).status, 2);
  assert.equal(run(['render', example, '--per-page', 'x']).status, 2);
  assert.equal(run(['pdf']).status, 2);
  assert.match(run(['render', example, '--theme', 'neon']).stderr, /--theme needs one of: classic, pencil, clean, noir, social/);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
