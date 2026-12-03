// Page geometry. The engine decides every size in millimetres, so a sheet
// never depends on the browser to fit its frames. Only the note text is
// fitted afterwards, by a small script in the page.

export const MARGIN = 9; // page margin
export const HEAD = 17; // title block height
export const FOOT = 6.5; // footer height
export const SECT = 3; // space between title block, frames and footer
export const GUT = 4.5; // space between cells
export const CELL_HEAD = 5.5; // shot strip above a frame (grid)
export const CAP_MIN = 15; // least height for the notes under a frame (grid)
export const NOTES_MIN = 52; // least width for the notes beside a frame (rows)
export const ROW_GAP = 4; // space between frame and notes (rows)

/** The area the frames may use on one sheet. */
export function bodyBox(paper) {
  return { w: paper.w - 2 * MARGIN, h: paper.h - 2 * MARGIN - HEAD - FOOT - 2 * SECT };
}

const r2 = (n) => Math.round(n * 100) / 100;

/** Grid: a frame with its notes underneath. Picks the column count that gives the biggest frames. */
function gridPlan(n, a, box) {
  let best = null;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    if (rows > 4) continue;
    const cellW = (box.w - (cols - 1) * GUT) / cols;
    const cellH = (box.h - (rows - 1) * GUT) / rows;
    const fhMax = cellH - CELL_HEAD - CAP_MIN;
    if (fhMax < 8) continue;
    const fh = Math.min(cellW / a, fhMax);
    const fw = fh * a;
    const score = fw * fh * (1 - 0.01 * (cols * rows - n));
    if (!best || score > best.score) best = { cols, rows, cellW, cellH, fw, fh, score };
  }
  if (!best) throw new Error('these frames do not fit one sheet; use fewer frames per page');
  const colW = Math.max(best.fw, Math.min(best.cellW, 52));
  return {
    kind: 'grid',
    cols: best.cols,
    rows: best.rows,
    colW: r2(colW),
    cellH: r2(best.cellH),
    fw: r2(best.fw),
    fh: r2(best.fh),
    fs: n <= 4 ? 9.2 : n <= 6 ? 8.2 : 7.6,
  };
}

/** Rows: the frame on one side, the notes on the other. */
function rowsPlan(n, a, box) {
  let best = null;
  for (let cols = 1; cols <= Math.min(3, n); cols++) {
    const rows = Math.ceil(n / cols);
    const cellW = (box.w - (cols - 1) * GUT) / cols;
    const cellH = (box.h - (rows - 1) * GUT) / rows;
    const fwMax = cellW - NOTES_MIN - ROW_GAP;
    const fw = Math.min(fwMax, cellH * a);
    if (fw < 22) continue;
    const fh = fw / a;
    const score = fw * fh * (1 - 0.01 * (cols * rows - n));
    if (!best || score > best.score) best = { cols, rows, cellW, cellH, fw, fh, score };
  }
  if (!best) throw new Error('these frames do not fit one sheet; use fewer frames per page');
  return {
    kind: 'rows',
    cols: best.cols,
    rows: best.rows,
    colW: r2(best.cellW),
    cellH: r2(best.cellH),
    fw: r2(best.fw),
    fh: r2(best.fh),
    fs: n <= 3 ? 9.4 : n <= 6 ? 8.4 : 7.6,
  };
}

/** The geometry for `perPage` frames of aspect `a` on `paper`. */
export function planSheet({ paper, layout, perPage, a }) {
  const box = bodyBox(paper);
  const plan = layout === 'rows' ? rowsPlan(perPage, a, box) : gridPlan(perPage, a, box);
  return { ...plan, bodyH: r2(box.h), bodyW: r2(box.w) };
}

/** Split shots into sheets of `perPage`. */
export function paginate(items, perPage) {
  const pages = [];
  for (let i = 0; i < items.length; i += perPage) pages.push(items.slice(i, i + perPage));
  return pages;
}
