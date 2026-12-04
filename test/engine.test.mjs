// Engine tests: validation, layout, rendering, camera arrows, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, SHOT_LIMITS, REQUIRED, MAX_SHOTS, MAX_DURATION } from '../skills/storyboard-md/scripts/lib/validate.mjs';
import { renderBoard, renderPreview, resolve, pageCount } from '../skills/storyboard-md/scripts/lib/render.mjs';
import { planSheet, paginate, bodyBox, GUT } from '../skills/storyboard-md/scripts/lib/layout.mjs';
import { artMarkup } from '../skills/storyboard-md/scripts/lib/art.mjs';
import { moveMarkup } from '../skills/storyboard-md/scripts/lib/moves.mjs';
import { textDir, langDir, esc, fmtDur, fmtTime } from '../skills/storyboard-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/storyboard-md/scripts/lib/papers.mjs';
import { FORMATS, FORMAT_IDS, LAYOUTS, MOVE_IDS, SIZE_IDS, safeImage, defaultPerPage } from '../skills/storyboard-md/scripts/lib/vocab.mjs';
import { THEMES, THEME_IDS } from '../skills/storyboard-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const shots = (n, extra = {}) => Array.from({ length: n }, (_, i) => ({ action: `Shot ${i + 1}`, duration: 2, ...extra }));
const base = { title: 'Test board', shots: shots(3) };

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('the examples cover every format and both layouts', () => {
  const docs = examples.map(load);
  assert.deepEqual([...new Set(docs.map((d) => d.format))].sort(), [...FORMAT_IDS].sort());
  assert.deepEqual([...new Set(docs.map((d) => d.layout))].sort(), [...LAYOUTS].sort());
  assert.deepEqual([...new Set(docs.map((d) => d.theme))].sort(), [...THEME_IDS].sort());
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base).errors, []);
  assert.match(validate({ shots: shots(1) }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x' }).errors.join(), /"shots" is required/);
  assert.match(validate({ title: 'x', shots: [] }).errors.join(), /"shots" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(121) }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, format: '21:9' }).errors.join(), /"format" is "21:9"/);
  assert.match(validate({ ...base, layout: 'cards' }).errors.join(), /"layout" is "cards"/);
  assert.match(validate({ ...base, perPage: 1 }).errors.join(), /"perPage" must be a whole number from 2 to 9/);
  assert.match(validate({ ...base, perPage: 10 }).errors.join(), /"perPage"/);
  assert.match(validate({ ...base, perPage: 4.5 }).errors.join(), /"perPage"/);
  assert.match(validate({ ...base, blanks: 'yes' }).errors.join(), /"blanks" must be true or false/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, director: 5 }).errors.join(), /"director" must be text/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
  assert.match(validate({ ...base, shots: 'none' }).errors.join(), /"shots" is required/);
  assert.match(validate({ ...base, shots: shots(MAX_SHOTS + 1) }).errors.join(), /limit is 200/);
});

test('validate: every shot field', () => {
  const bad = (shot) => validate({ ...base, shots: [shot] }).errors.join();
  assert.match(bad(null), /shots\[0\] must be an object/);
  assert.match(bad({ colour: 1 }), /shots\[0\]: unknown field "colour"/);
  assert.match(bad({ size: 'HUGE' }), /"size" is "HUGE"/);
  assert.match(bad({ move: 'spin' }), /"move" is "spin"/);
  assert.match(bad({ duration: -1 }), /"duration" must be a number of seconds/);
  assert.match(bad({ duration: MAX_DURATION + 1 }), /"duration"/);
  assert.match(bad({ duration: '3' }), /"duration"/);
  assert.match(bad({ scene: {} }), /"scene" must be text or a number/);
  assert.match(bad({ shot: 'x'.repeat(13) }), /"shot" is longer than 12/);
  assert.match(bad({ action: 'x'.repeat(401) }), /"action" has 401 characters; the limit is 400/);
  assert.match(bad({ dialogue: 5 }), /"dialogue" must be text/);
  assert.match(bad({ image: 'javascript:alert(1)' }), /"image" must be an http\(s\) URL/);
  assert.equal(bad({ size: 'MS', move: 'pan-left', duration: 2.5, scene: 1, shot: '1A', action: 'a', dialogue: 'b', sound: 'c', image: 'frames/one.png' }), '');
  for (const size of SIZE_IDS) assert.equal(bad({ size }), '', size);
  for (const move of MOVE_IDS) assert.equal(bad({ move }), '', move);
});

test('validate: warnings for missing durations and actions, and for dense rows', () => {
  const w = (d) => validate(d).warnings.join();
  assert.match(w({ title: 'x', shots: [{ duration: 2, action: 'a' }, { action: 'b' }] }), /1 of 2 shots have no "duration"/);
  assert.match(w({ title: 'x', shots: [{ duration: 2 }] }), /no "action"/);
  assert.match(w({ ...base, layout: 'rows', perPage: 8 }), /small frames/);
  assert.equal(w({ title: 'x', shots: [{ action: 'a' }, { action: 'b' }] }), '');
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, version: '🎬'.repeat(24) }).errors, []);
  assert.equal(validate({ ...base, version: '🎬'.repeat(25) }).errors.length, 1);
});

test('safeImage keeps real images and drops everything else', () => {
  for (const ok of ['https://example.com/a.png', 'http://example.com/a?b=1', 'frames/one.jpg', 'one two.webp', 'data:image/png;base64,iVBORw0KGgo=', '../up.png']) assert.equal(safeImage(ok), ok, ok);
  for (const bad of ['javascript:alert(1)', 'file:///etc/passwd', '//evil.example/a.png', '/abs/a.png', 'a.txt', 'data:text/html;base64,PHNjcmlwdD4=', 'data:image/svg+xml;base64,PHN2Zz4=', 'C:\\x\\a.png', '', 5, null, 'frame.png?x=1', 'https://exa mple.com/a.png']) {
    assert.equal(safeImage(bad), '', String(bad));
  }
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/storyboard-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/storyboard-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/storyboard-md.schema.json to skills/storyboard-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.format.enum, FORMAT_IDS);
  assert.deepEqual(schema.properties.layout.enum, LAYOUTS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  const item = schema.properties.shots.items.properties;
  assert.deepEqual(item.size.enum, SIZE_IDS);
  assert.deepEqual(item.move.enum, MOVE_IDS);
  for (const [k, max] of Object.entries(SHOT_LIMITS)) assert.equal(item[k].maxLength, max, k);
  assert.equal(item.duration.maximum, MAX_DURATION);
  assert.equal(schema.properties.shots.maxItems, MAX_SHOTS);
  assert.deepEqual(Object.keys(schema.properties).filter((k) => k !== '$schema').sort(), ['art', 'blanks', 'client', 'date', 'director', 'format', 'guides', 'lang', 'layout', 'paper', 'perPage', 'shots', 'theme', 'title', 'version']);
});

test('layout: frames keep their aspect ratio and every cell fits the page', () => {
  for (const paper of PAPER_IDS) {
    const box = bodyBox(PAPERS[paper]);
    for (const format of FORMAT_IDS) {
      for (const layout of LAYOUTS) {
        for (let perPage = 2; perPage <= 9; perPage++) {
          const label = `${paper}/${format}/${layout}/${perPage}`;
          let g;
          try {
            g = planSheet({ paper: PAPERS[paper], layout, perPage, a: FORMATS[format] });
          } catch (e) {
            assert.match(e.message, /do not fit/, label);
            continue;
          }
          assert.ok(Math.abs(g.fw / g.fh - FORMATS[format]) < 0.02, `${label}: aspect ${g.fw / g.fh}`);
          assert.ok(g.cols * g.rows >= perPage, label);
          assert.ok(g.cols * g.colW + (g.cols - 1) * GUT <= box.w + 0.1, `${label}: columns too wide`);
          assert.ok(g.rows * g.cellH + (g.rows - 1) * GUT <= box.h + 0.1, `${label}: rows too tall`);
          assert.ok(g.fw <= g.colW + 0.01 && g.fh <= g.cellH + 0.01, `${label}: frame bigger than its cell`);
          assert.ok(g.fw >= 18 && g.fh >= 10, `${label}: frame is tiny (${g.fw} x ${g.fh})`);
        }
      }
    }
  }
});

test('layout: every default perPage plans on every paper', () => {
  for (const paper of PAPER_IDS) {
    for (const format of FORMAT_IDS) {
      for (const layout of LAYOUTS) {
        assert.ok(planSheet({ paper: PAPERS[paper], layout, perPage: defaultPerPage(layout, format), a: FORMATS[format] }).fw > 20);
      }
    }
  }
});

test('paginate and pageCount', () => {
  assert.deepEqual(paginate([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.equal(pageCount({ ...base, shots: shots(13), perPage: 6 }), 3);
  assert.equal(pageCount({ ...base, shots: shots(12), perPage: 6 }), 2);
  assert.equal(pageCount({ ...base, shots: shots(1) }), 1);
  assert.equal(pageCount({ ...base, shots: shots(7) }, { perPage: 7 }), 1);
});

test('resolve: running totals add up, and options override the document', () => {
  const r = resolve({ title: 't', shots: [{ duration: 3 }, { duration: 2.5 }, {}, { duration: 4 }] });
  assert.deepEqual(r.shots.map((s) => s.run), [3, 5.5, 5.5, 9.5]);
  assert.equal(r.total, 9.5);
  assert.equal(r.timed, true);
  assert.equal(resolve({ title: 't', shots: [{}] }).timed, false);
  const o = resolve({ ...base, format: '9:16', layout: 'rows', perPage: 3 }, { format: '1:1', layout: 'grid', perPage: 5, paper: 'letter' });
  assert.deepEqual([o.format, o.layout, o.perPage, o.paper.label], ['1:1', 'grid', 5, PAPERS.letter.label]);
  assert.throws(() => resolve({ ...base, format: '21:9' }), /unknown format/);
  assert.throws(() => resolve({ ...base, layout: 'cards' }), /unknown layout/);
  assert.throws(() => resolve({ ...base, perPage: 12 }), /whole number from 2 to 9/);
});

test('time formats', () => {
  assert.equal(fmtDur(3), '3s');
  assert.equal(fmtDur(2.5), '2.5s');
  assert.equal(fmtDur(65), '1:05');
  assert.equal(fmtDur(-1), '');
  assert.equal(fmtDur('x'), '');
  assert.equal(fmtTime(0), '0:00');
  assert.equal(fmtTime(12), '0:12');
  assert.equal(fmtTime(72.5), '1:12.5');
  assert.equal(fmtTime(30), '0:30');
});

test('render: one sheet per page, the right page size, theme CSS, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderBoard({ ...base, shots: shots(7), perPage: 4 }, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<section class="sheet /g) || []).length, 2);
      assert.equal((html.match(/<figure class="cell/g) || []).length, 7);
      assert.match(html, new RegExp(`class="sheet theme-${theme}"`));
      assert.match(html, /data-fit="pending" data-pages="2"/);
      assert.match(html, /<title>Test board<\/title>/);
      assert.match(html, /Page <\/i> 2 <i>of<\/i> 2|<i>Page<\/i> 2 <i>of<\/i> 2/);
    }
  }
});

test('render: title block, page numbers and running total', () => {
  const doc = load('cafe-ad.json');
  const html = renderBoard(doc, { theme: 'clean' });
  assert.match(html, /Morning Ritual/);
  assert.match(html, /<dt>Director<\/dt><dd dir="auto">Ines Calloway<\/dd>/);
  assert.match(html, /<dt>Version<\/dt><dd dir="auto">v3<\/dd>/);
  assert.match(html, /<dt>Runtime<\/dt><dd dir="auto">0:30<\/dd>/);
  assert.match(html, /<i>Page<\/i> 1 <i>of<\/i> 2/);
  assert.match(html, /Frames 1–6 of 8/);
  assert.match(html, /Frames 7–8 of 8/);
  assert.match(html, /Running total <b>0:30<\/b> of 0:30/);
  assert.match(html, /<span class="c-run"><i>run<\/i> 0:30<\/span>/);
  const bare = renderBoard({ title: 'T', shots: [{ action: 'a' }] });
  const page = bare.split('<body>')[1];
  assert.doesNotMatch(page, /Runtime|Running total|c-run/);
  assert.doesNotMatch(page, /<dt>Director/);
});

test('render: options override the document; unknown values throw', () => {
  assert.match(renderBoard({ ...base, theme: 'noir' }), /class="sheet theme-noir"/);
  assert.match(renderBoard({ ...base, theme: 'noir' }, { theme: 'pencil' }), /class="sheet theme-pencil"/);
  assert.throws(() => renderBoard(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderBoard(base, { theme: 'constructor' }), /unknown theme/);
  assert.throws(() => renderBoard(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderBoard(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderBoard(base), /fonts\.googleapis/);
});

test('render: grid and rows layouts mark their cells and notes', () => {
  const doc = { title: 'T', shots: [{ action: 'Act', dialogue: 'Say', sound: 'Noise', move: 'pan-left', size: 'MS' }] };
  const grid = renderBoard(doc, { layout: 'grid' });
  assert.match(grid, /<div class="cap fitbox"><p class="a" dir="auto">Act<\/p><p class="d" dir="auto"><span class="lb">DIA<\/span>Say<\/p><p class="s" dir="auto"><span class="lb">SND<\/span>Noise<\/p><\/div>/);
  const rows = renderBoard(doc, { layout: 'rows' });
  assert.match(rows, /class="cell row"/);
  assert.match(rows, /<div class="side fitbox">/);
  assert.match(rows, /<dt class="lb">Dialogue<\/dt><dd dir="auto">Say<\/dd>/);
  assert.match(rows, /<dt class="lb">Camera<\/dt><dd>Pan left<\/dd>/);
});

test('render: camera arrows draw for every move except static', () => {
  for (const move of MOVE_IDS) {
    const html = renderBoard({ title: 'T', shots: [{ action: 'a', move }] });
    if (move === 'static') {
      assert.doesNotMatch(html, /<svg class="mv"/, move);
      assert.doesNotMatch(html, /class="f-move"/, move);
    } else {
      assert.match(html, /<svg class="mv"[^>]*><g class="halo">.+<\/g><g class="ln">.+<\/g><\/svg>/, move);
      assert.match(html, /class="f-move"/, move);
    }
  }
  for (const W of [56.25, 100, 133.33, 177.78, 239]) {
    for (const move of MOVE_IDS) {
      const svg = moveMarkup(move, W);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${move} at ${W}`);
    }
  }
  assert.equal(moveMarkup('static', 100), '');
  assert.equal(moveMarkup('spin', 100), '');
});

test('render: guides show on empty frames, an image replaces them', () => {
  const empty = renderBoard({ title: 'T', shots: [{ action: 'a' }] });
  assert.match(empty, /<svg class="gd"/);
  assert.doesNotMatch(empty, /<img/);
  assert.doesNotMatch(renderBoard({ title: 'T', guides: false, shots: [{ action: 'a' }] }), /class="gd"/);
  const pic = renderBoard({ title: 'T', shots: [{ action: 'a', image: 'frames/one two.png' }] });
  assert.match(pic, /<img class="f-img" src="frames\/one two\.png" alt="">/);
  assert.doesNotMatch(pic, /class="gd"/);
  assert.doesNotMatch(renderBoard({ title: 'T', shots: [{ action: 'a', image: 'javascript:alert(1)' }] }), /<img/);
});

test('render: placeholder art fills empty frames, "art": "none" turns it off', () => {
  const doc = { title: 'T', blanks: true, perPage: 3, shots: [{ size: 'WS', action: 'A street at dawn. She waits.' }, { size: 'CU', action: 'A cup of coffee.' }] };
  const html = renderBoard(doc);
  assert.equal((html.match(/<svg class="art"/g) || []).length, 2, 'one scene per shot, none on blank frames');
  assert.doesNotMatch(renderBoard({ ...doc, art: 'none' }), /class="art"/);
  assert.doesNotMatch(renderBoard(doc, { art: 'none' }), /class="art"/);
  assert.doesNotMatch(renderBoard({ title: 'T', shots: [{ action: 'a', image: 'a.png' }] }), /class="art"/);
  assert.match(validate({ ...doc, art: 'lots' }).errors.join(), /"art" is "lots"/);
  assert.throws(() => renderBoard(doc, { art: 'lots' }), /unknown art/);
});

test('art: the scene follows the shot size and the action words', () => {
  const wide = artMarkup({ size: 'WS', action: 'A ferry by the pier. Nora waits.' }, 177.8);
  const insert = artMarkup({ size: 'INS', action: 'A paper cup on the sill.' }, 177.8);
  assert.notEqual(wide, insert);
  assert.equal(artMarkup({ size: 'WS', action: 'A ferry by the pier. Nora waits.' }, 177.8), wide, 'same input, same scene');
  for (const size of ['EWS', 'WS', 'MWS', 'MS', 'MCU', 'CU', 'ECU', 'OTS', '2S', 'POV', 'INS', 'AER', undefined]) {
    for (const W of [56.25, 100, 177.8, 239]) {
      const svg = artMarkup({ size, action: '' }, W);
      assert.ok(svg.length > 50, `${size} at ${W} draws something`);
      assert.doesNotMatch(svg, /NaN|undefined/);
    }
  }
  assert.doesNotMatch(artMarkup({ size: 'MS', action: '<script>alert(1)</script>' }, 100), /script|alert/);
});

test('render: blank frames fill the last page only when asked', () => {
  const doc = { title: 'T', perPage: 4, shots: shots(5) };
  assert.equal((renderBoard(doc).match(/<figure class="cell/g) || []).length, 5);
  const filled = renderBoard({ ...doc, blanks: true });
  assert.equal((filled.match(/<figure class="cell/g) || []).length, 8);
  assert.equal((filled.match(/cell blank|cell row blank/g) || []).length, 3);
  assert.equal((renderBoard({ ...doc, blanks: true }, { layout: 'rows' }).match(/cell row blank/g) || []).length, 3);
});

test('preview: page one in each theme, with labels', () => {
  const html = renderPreview({ ...base, shots: shots(9), perPage: 4 });
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  assert.equal((html.match(/<section class="sheet /g) || []).length, THEME_IDS.length);
  assert.equal((html.match(/<figure class="cell/g) || []).length, THEME_IDS.length * 4);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['noir'] }).match(/<figure class="preview"/g) || []).length, 1);
  assert.throws(() => renderPreview(base, { themes: ['neon'] }), /unknown theme/);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = {
    title: 'لقطات الإعلان',
    director: 'سلمى',
    lang: 'ar',
    shots: [{ action: 'مقهى هادئ عند الفجر', dialogue: 'صباح الخير', sound: 'عصافير', size: 'WS', duration: 3 }],
  };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderBoard(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="tb-title" dir="auto">لقطات الإعلان<\/h1>/);
  assert.match(html, /<p class="a" dir="auto">مقهى هادئ عند الفجر<\/p>/);
  const jp = renderBoard({ title: 'コーヒーの朝', shots: [{ action: '静かな通りの夜明け。', dialogue: 'おはよう', duration: 2 }] });
  assert.match(jp, /コーヒーの朝/);
  assert.match(jp, /静かな通りの夜明け。/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
  const ru = renderBoard({ title: 'Утренний ритуал', shots: [{ action: 'Рассвет над улицей.' }] });
  assert.match(ru, /Утренний ритуал/);
  const fr = renderBoard({ title: 'Café crème', shots: [{ action: 'Une mousse à l’œuf' }] });
  assert.match(fr, /Café crème/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id}: two font families`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  const pairs = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(pairs).size, THEME_IDS.length, 'each theme has its own type pairing');
});
