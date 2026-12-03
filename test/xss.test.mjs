// Every piece of user text must reach the page escaped. Three layers:
//   1. known attack strings in every field, theme and paper;
//   2. the same page with harmless text must have exactly the same tags (nothing was injected);
//   3. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderBoard, renderPreview } from '../skills/storyboard-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/storyboard-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/storyboard-md/scripts/lib/papers.mjs';
import { MOVE_IDS } from '../skills/storyboard-md/scripts/lib/vocab.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const DOC_FIELDS = ['title', 'client', 'director', 'version', 'date'];
const SHOT_FIELDS = ['scene', 'shot', 'size', 'action', 'dialogue', 'sound', 'image'];

/** Count tags by name: { div: 12, svg: 8, ... }. */
function tagCounts(html) {
  const counts = {};
  for (const [, name] of html.matchAll(/<([a-z][a-z0-9-]*)\b/gi)) counts[name.toLowerCase()] = (counts[name.toLowerCase()] || 0) + 1;
  return counts;
}

/** The only <script> is the fit script; no tag carries an on* handler; no tag was added. */
function assertSafe(html, baseline, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.deepEqual(tagCounts(html), tagCounts(baseline), `${label}: the attack changed the tags on the page`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
  assert.doesNotMatch(html, /<(iframe|object|embed|link\b[^>]*rel="?import)/i, `${label}: injected element`);
}

const shotWith = (field, value) => ({ action: 'A', dialogue: 'D', sound: 'S', size: 'MS', scene: 1, shot: 1, duration: 2, move: 'pan-left', [field]: value });

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of DOC_FIELDS) {
      const doc = { title: 'T', shots: [shotWith('x', 'x')], [field]: attack };
      const plain = { ...doc, [field]: 'x' };
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) {
          assertSafe(renderBoard(doc, { theme, paper }), renderBoard(plain, { theme, paper }), `${field}/${theme}/${paper}: ${attack}`);
        }
      }
    }
    for (const field of SHOT_FIELDS) {
      for (const layout of ['grid', 'rows']) {
        const doc = { title: 'T', blanks: true, shots: [shotWith(field, attack)] };
        const plain = { ...doc, shots: [shotWith(field, 'x')] };
        for (const theme of THEME_IDS) assertSafe(renderBoard(doc, { theme, layout }), renderBoard(plain, { theme, layout }), `shot ${field}/${theme}/${layout}: ${attack}`);
      }
    }
  }
});

test('shot fields that are not text cannot break the page', () => {
  const odd = [null, 5, {}, [], true, ['<script>'], { move: '<script>' }];
  for (const value of odd) {
    for (const field of ['move', 'size', 'image', 'action', 'dialogue', 'sound', 'scene', 'shot', 'duration']) {
      const html = renderBoard({ title: 'T', shots: [shotWith(field, value)] });
      assert.equal((html.match(/<script\b/gi) || []).length, 1, `${field}=${JSON.stringify(value)}`);
    }
  }
  for (const key of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    const html = renderBoard({ title: 'T', shots: [shotWith('move', key), shotWith('size', key)] });
    const page = html.split('<body>')[1].split('<script>')[0];
    assert.doesNotMatch(page, /function|\[object/, key);
    assert.doesNotMatch(renderBoard({ title: 'T', shots: [{ action: 'a', move: key }] }), /<svg class="mv"/, key);
  }
});

test('hostile image sources never become an <img>', () => {
  for (const image of ['javascript:alert(1)', 'data:text/html;base64,PHNjcmlwdD4=', 'x" onerror="alert(1)', "x' onerror='alert(1)", 'file:///etc/passwd', '//evil.example/a.png', '<img src=x>']) {
    assert.doesNotMatch(renderBoard({ title: 'T', shots: [shotWith('image', image)] }), /<img/, image);
  }
  const html = renderBoard({ title: 'T', shots: [shotWith('image', 'a"b.png')] });
  assert.match(html, /src="a&quot;b\.png"/);
});

test('the lang attribute cannot break out of its quotes', () => {
  const doc = { title: 'T', lang: 'en" onload="alert(1)', shots: [shotWith('x', 'x')] };
  const html = renderBoard(doc);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, renderBoard({ ...doc, lang: 'en' }), 'lang');
});

test('preview escapes too', () => {
  const doc = { title: ATTACKS[0], client: ATTACKS[2], director: ATTACKS[3], shots: [shotWith('action', ATTACKS[1]), shotWith('sound', ATTACKS[4])] };
  const plain = { title: 'x', client: 'x', director: 'x', shots: [shotWith('action', 'x'), shotWith('sound', 'x')] };
  assertSafe(renderPreview(doc), renderPreview(plain), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 250;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const n = 1 + Math.floor(r() * 4);
    const make = (t) => ({
      title: t(12),
      client: t(6),
      director: t(6),
      version: t(4),
      date: t(4),
      shots: Array.from({ length: n }, (_, k) => ({
        scene: t(3),
        shot: t(3),
        size: t(3),
        action: t(20),
        dialogue: t(10),
        sound: t(10),
        image: t(5),
        move: MOVE_IDS[(i + k) % MOVE_IDS.length],
        duration: k + 1,
      })),
    });
    const doc = make(text);
    const plain = make(() => 'x');
    const theme = THEME_IDS[i % THEME_IDS.length];
    const layout = i % 2 ? 'rows' : 'grid';
    try {
      assertSafe(renderBoard(doc, { theme, layout }), renderBoard(plain, { theme, layout }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
