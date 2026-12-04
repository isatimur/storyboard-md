// Render a storyboard document to one self-contained HTML file.
// One <section class="sheet"> per page, sized to the paper. The engine sets
// every frame size in millimetres; a small inline script then shrinks the
// note text of any shot that overflows its box (data-fit="ok" on <html>).

import { esc, langDir, fmtDur, fmtTime } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { ART_MODES, FORMATS, DEFAULT_FORMAT, DEFAULT_LAYOUT, LAYOUTS, SIZES, MOVES, safeImage, defaultPerPage, PER_PAGE } from './vocab.mjs';
import { moveMarkup, guideMarkup } from './moves.mjs';
import { artMarkup } from './art.mjs';
import { planSheet, paginate, MARGIN, HEAD, FOOT, SECT, GUT, ROW_GAP } from './layout.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const has = (obj, key) => typeof key === 'string' && Object.hasOwn(obj, key);

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#cfd2d0;display:flex;flex-direction:column;align-items:center;gap:30px;padding:32px 16px}
.sheet{position:relative;flex:none;width:var(--pw);height:var(--ph);padding:var(--m);display:flex;flex-direction:column;gap:var(--sect);overflow:hidden;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.2);overflow-wrap:anywhere}
.tb{flex:none;height:var(--head);display:flex;align-items:stretch;justify-content:space-between;gap:6mm;min-width:0}
.tb-main{min-width:0;display:flex;flex-direction:column;justify-content:center}
.tb-title{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.tb-meta{display:flex;align-items:center;gap:5mm;flex-wrap:nowrap;min-width:0}
.tb-meta>div{min-width:0}
.tb-meta dt,.tb-meta dd{white-space:nowrap}
.tb-page{display:flex;flex-direction:column;justify-content:center;align-items:flex-end;flex:none;white-space:nowrap}
.stage{flex:none;height:var(--bh);display:grid;justify-content:center;align-content:start;
  grid-template-columns:repeat(var(--cols),var(--colw));grid-auto-rows:var(--cellh);gap:var(--gut)}
.ft{flex:none;height:var(--foot);display:flex;align-items:center;justify-content:space-between;gap:6mm;white-space:nowrap}
.cell{min-width:0;min-height:0;display:flex;flex-direction:column;font-size:calc(var(--fs) * var(--s, 1))}
.cell.row{flex-direction:row;gap:4mm}
.c-head{flex:none;display:flex;align-items:center;gap:1.6mm;white-space:nowrap;overflow:hidden}
.c-head>*{flex:none}
.c-head .sp{flex:1 1 0;min-width:0}
.cell:not(.row)>.c-head{height:5.5mm}
.frame{position:relative;flex:none;overflow:hidden;align-self:center}
.row>.frame{align-self:flex-start}
.frame svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:hidden}
.art .sky{fill:var(--a-sky,#e8eaed)}.art .gr{fill:var(--a-gr,#d3d7dc)}.art .md{fill:var(--a-md,#b9bfc7)}.art .ink{fill:var(--a-ink,#3a4049)}.art .ac{fill:var(--a-ac,#f08a5d)}.art .lt{fill:var(--a-lt,#fafafa)}
.art .acs,.art .lts,.art .inks{fill:none;stroke-linecap:round;stroke-linejoin:round}
.art .acs{stroke:var(--a-ac,#f08a5d);stroke-width:1.5px}.art .lts{stroke:var(--a-lt,#fafafa);stroke-width:.9px}.art .inks{stroke:var(--a-ink,#3a4049);stroke-width:1.3px}
.f-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.mv .halo,.mv .ln{stroke-linecap:round;stroke-linejoin:round}
.mv .halo{color:var(--halo);stroke:currentColor;fill:currentColor;stroke-width:5.4px}
.mv .ln{color:var(--arrow);stroke:currentColor;fill:currentColor;stroke-width:2.3px}
.gd path{fill:none;stroke:var(--guide);stroke-width:.45px;stroke-dasharray:1.6 1.6}
.gd .cx{stroke-dasharray:none;stroke-width:.6px}
.f-move{position:absolute;white-space:nowrap}
.cap,.side{min-height:0;overflow:hidden}
.cap{flex:1 1 auto}
.side{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}
.cap p,.nt>div{white-space:pre-line}
.cap p+p,.nt>div+div{margin-top:.28em}
.lb{display:inline-block;margin-inline-end:.45em;font-style:normal}
.nt{flex:1;min-height:0;overflow:hidden}
.nt dt{display:block}
.blank .ruled{display:block;border-bottom:.2mm solid var(--guide);height:3.4mm}
.preview{display:flex;flex-direction:column;align-items:center;gap:10px}
.preview .sheet{zoom:.5}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
.previews{display:flex;flex-wrap:wrap;justify-content:center;gap:28px}
@media print{
  html,body{width:var(--pw)}
  body{background:none;padding:0;display:block}
  .sheet{box-shadow:none;margin:0;break-after:page;page-break-after:always}
  .sheet:last-of-type{break-after:auto;page-break-after:auto}
}`;

// Shrink each shot's note text in small steps until it fits its box. Runs again
// after web fonts load and before printing. data-fit and data-minscale go on <html>.
const FIT_SCRIPT = `(function(){function fit(){var bad=0,min=1;document.querySelectorAll('.cell').forEach(function(c){var b=c.querySelector('.fitbox');if(!b)return;var s=1;c.style.setProperty('--s','1');while(b.scrollHeight>b.clientHeight+1&&s>0.5){s=Math.round((s-0.04)*100)/100;c.style.setProperty('--s',String(s));}if(b.scrollHeight>b.clientHeight+1)bad++;if(s<min)min=s;});document.documentElement.setAttribute('data-minscale',String(min));document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = has(THEMES, id) ? THEMES[id] : null;
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  if (!has(PAPERS, id)) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return PAPERS[id];
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** Turn a document and options into everything the renderer needs. */
export function resolve(doc, opts = {}) {
  const format = opts.format || doc.format || DEFAULT_FORMAT;
  if (!has(FORMATS, format)) throw new Error(`unknown format "${format}"; use one of: ${Object.keys(FORMATS).join(', ')}`);
  const layout = opts.layout || doc.layout || DEFAULT_LAYOUT;
  if (!LAYOUTS.includes(layout)) throw new Error(`unknown layout "${layout}"; use one of: ${LAYOUTS.join(', ')}`);
  const paper = pickPaper(opts.paper || doc.paper || DEFAULT_PAPER);
  let perPage = Number(opts.perPage ?? doc.perPage ?? defaultPerPage(layout, format));
  if (!Number.isInteger(perPage) || perPage < PER_PAGE.min || perPage > PER_PAGE.max) {
    throw new Error(`frames per page must be a whole number from ${PER_PAGE.min} to ${PER_PAGE.max}`);
  }
  const a = FORMATS[format];
  const geom = planSheet({ paper, layout, perPage, a });
  // Running times: each shot ends at the sum of the lengths so far.
  let run = 0;
  const shots = (Array.isArray(doc.shots) ? doc.shots : []).map((s, i) => {
    const raw = s && typeof s === 'object' ? s : {};
    const d = typeof raw.duration === 'number' && Number.isFinite(raw.duration) && raw.duration >= 0 ? raw.duration : null;
    run += d ?? 0;
    return { ...raw, n: i, duration: d, run, shotNo: raw.shot ?? i + 1 };
  });
  const timed = shots.some((s) => s.duration !== null);
  return { format, layout, paper, perPage, a, geom, shots, pages: paginate(shots, perPage), total: run, timed };
}

/** How many sheets a document prints on. */
export function pageCount(doc, opts) {
  return resolve(doc, opts).pages.length;
}

const dirOf = (text) => ` dir="auto"`;

function frame(s, ctx) {
  const { geom, a, guides } = ctx;
  const W = Math.round(a * 10000) / 100;
  const img = safeImage(s.image);
  const move = has(MOVES, s.move) && s.move !== 'static' ? s.move : '';
  const arrows = move ? moveMarkup(move, W) : '';
  const box = `viewBox="0 0 ${W} 100"`;
  return (
    `<div class="frame" style="width:${geom.fw}mm;height:${geom.fh}mm">` +
    (img
      ? `<img class="f-img" src="${esc(img)}" alt="">`
      : (ctx.art && !s.blank ? `<svg class="art" ${box} aria-hidden="true">${artMarkup(s, W)}</svg>` : '') + (guides ? `<svg class="gd" ${box} aria-hidden="true">${guideMarkup(W)}</svg>` : '')) +
    (arrows ? `<svg class="mv" ${box} aria-hidden="true"><g class="halo">${arrows}</g><g class="ln">${arrows}</g></svg>` : '') +
    (move ? `<span class="f-move">${esc(MOVES[move])}</span>` : '') +
    `</div>`
  );
}

function head(s, ctx, full) {
  const scene = s.scene !== undefined && s.scene !== '' ? `<span class="sc">${esc(s.scene)}</span>` : '';
  const size = typeof s.size === 'string' && s.size ? s.size : '';
  const sizeName = has(SIZES, size) ? SIZES[size] : '';
  const dur = s.duration !== null ? fmtDur(s.duration) : '';
  const run = ctx.timed && s.duration !== null ? `<span class="c-run"><i>run</i> ${esc(fmtTime(s.run))}</span>` : '';
  const showName = full && ctx.geom.colW - ctx.geom.fw - ROW_GAP >= 85;
  return (
    `<div class="c-head"><span class="c-no">${scene}<span class="sh">${esc(s.shotNo)}</span></span>` +
    (size ? `<span class="c-size" title="${esc(sizeName)}">${esc(size)}${showName && sizeName ? `<small> ${esc(sizeName)}</small>` : ''}</span>` : '') +
    `<span class="sp"></span>` +
    (dur ? `<span class="c-dur">${esc(dur)}</span>` : '') +
    run +
    `</div>`
  );
}

function notesGrid(s) {
  const out = [];
  if (s.action) out.push(`<p class="a"${dirOf()}>${esc(s.action)}</p>`);
  if (s.dialogue) out.push(`<p class="d"${dirOf()}><span class="lb">DIA</span>${esc(s.dialogue)}</p>`);
  if (s.sound) out.push(`<p class="s"${dirOf()}><span class="lb">SND</span>${esc(s.sound)}</p>`);
  return out.join('');
}

function notesRows(s) {
  const out = [];
  if (has(MOVES, s.move)) out.push(`<div class="m"><dt class="lb">Camera</dt><dd>${esc(MOVES[s.move])}</dd></div>`);
  if (s.action) out.push(`<div class="a"><dt class="lb">Action</dt><dd${dirOf()}>${esc(s.action)}</dd></div>`);
  if (s.dialogue) out.push(`<div class="d"><dt class="lb">Dialogue</dt><dd${dirOf()}>${esc(s.dialogue)}</dd></div>`);
  if (s.sound) out.push(`<div class="s"><dt class="lb">Sound</dt><dd${dirOf()}>${esc(s.sound)}</dd></div>`);
  return out.join('');
}

function cell(s, ctx) {
  const rows = ctx.layout === 'rows';
  if (rows) {
    return `<figure class="cell row">${frame(s, ctx)}<div class="side fitbox">${head(s, ctx, true)}<dl class="nt">${notesRows(s)}</dl></div></figure>`;
  }
  return `<figure class="cell">${head(s, ctx, false)}${frame(s, ctx)}<div class="cap fitbox">${notesGrid(s)}</div></figure>`;
}

function blankCell(ctx) {
  const rows = ctx.layout === 'rows';
  const lines = '<span class="ruled"></span>'.repeat(rows ? 6 : 4);
  const head = `<div class="c-head"><span class="c-no"><span class="sh">&nbsp;</span></span><span class="sp"></span></div>`;
  if (rows) return `<figure class="cell row blank">${frame({ blank: true }, ctx)}<div class="side">${head}<div class="nt">${lines}</div></div></figure>`;
  return `<figure class="cell blank">${head}${frame({ blank: true }, ctx)}<div class="cap">${lines}</div></figure>`;
}

function titleBlock(doc, ctx, pageNo, pageTotal) {
  const meta = [
    ['Director', doc.director],
    ['Version', doc.version],
    ['Date', doc.date],
    ['Format', ctx.format],
    ctx.timed ? ['Runtime', fmtTime(ctx.total)] : null,
  ].filter((m) => m && m[1] !== undefined && m[1] !== '');
  return (
    `<header class="tb"><div class="tb-main"><h1 class="tb-title" dir="auto">${esc(doc.title)}</h1>` +
    (doc.client ? `<p class="tb-client" dir="auto">${esc(doc.client)}</p>` : '') +
    `</div><dl class="tb-meta">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd dir="auto">${esc(v)}</dd></div>`).join('')}</dl>` +
    `<div class="tb-page"><span class="pg"><i>Page</i> ${pageNo} <i>of</i> ${pageTotal}</span></div></header>`
  );
}

function footer(ctx, pageShots, from, total) {
  const to = from + pageShots.length - 1;
  const last = pageShots[pageShots.length - 1];
  const timedHere = pageShots.reduce((t, s) => t + (s.duration ?? 0), 0);
  return (
    `<footer class="ft"><span>Frames ${from}–${to} of ${total}</span>` +
    (ctx.timed ? `<span>This page ${esc(fmtTime(timedHere))}</span><span>Running total <b>${esc(fmtTime(last.run))}</b> of ${esc(fmtTime(ctx.total))}</span>` : '') +
    `</footer>`
  );
}

function sheet(doc, ctx, theme, pageShots, pageIndex) {
  const { geom, paper } = ctx;
  const style =
    `--pw:${paper.w}mm;--ph:${paper.h}mm;--m:${MARGIN}mm;--head:${HEAD}mm;--foot:${FOOT}mm;--sect:${SECT}mm;--gut:${GUT}mm;` +
    `--bh:${geom.bodyH}mm;--cols:${geom.cols};--colw:${geom.colW}mm;--cellh:${geom.cellH}mm;--fs:${geom.fs}pt`;
  const from = pageIndex * ctx.perPage + 1;
  const cells = pageShots.map((s) => cell(s, ctx));
  if (ctx.blanks) for (let i = pageShots.length; i < ctx.perPage; i++) cells.push(blankCell(ctx));
  return (
    `<section class="sheet theme-${theme.id}" style="${style}" aria-label="Page ${pageIndex + 1}">` +
    titleBlock(doc, ctx, pageIndex + 1, ctx.pages.length) +
    `<div class="stage">${cells.join('')}</div>` +
    footer(ctx, pageShots, from, ctx.shots.length) +
    `</section>`
  );
}

function page({ doc, themes, paper, body, webfonts, pages }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending" data-pages="${pages}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--pw:${paper.w}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function context(doc, opts) {
  const r = resolve(doc, opts);
  const art = opts.art ?? doc.art ?? 'auto';
  if (!ART_MODES.includes(art)) throw new Error(`unknown art "${art}"; use one of: ${ART_MODES.join(', ')}`);
  return { ...r, guides: (opts.guides ?? doc.guides) !== false, blanks: (opts.blanks ?? doc.blanks) === true, art: art !== 'none' };
}

/** Render the storyboard. Options override the document's theme, paper, format, layout and perPage. */
export function renderBoard(doc, opts = {}) {
  const theme = pickTheme(opts.theme || doc.theme || DEFAULT_THEME);
  const ctx = context(doc, opts);
  const body = ctx.pages.map((shots, i) => sheet(doc, ctx, theme, shots, i)).join('\n');
  return page({ doc, themes: [theme], paper: ctx.paper, body, webfonts: opts.webfonts !== false, pages: ctx.pages.length });
}

/** Render page one of the same storyboard in several themes, for the user to pick one. */
export function renderPreview(doc, opts = {}) {
  const ids = opts.themes || THEME_IDS;
  const themes = ids.map(pickTheme);
  const ctx = context(doc, opts);
  const body =
    `<div class="previews">` +
    themes
      .map((t) => `<figure class="preview">${sheet(doc, ctx, t, ctx.pages[0], 0)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
      .join('\n') +
    `</div>`;
  return page({ doc, themes, paper: ctx.paper, body, webfonts: opts.webfonts !== false, pages: 1 });
}
