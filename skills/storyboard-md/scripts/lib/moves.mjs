// Camera-move arrows as SVG. Each move draws in a box that is W units wide
// and 100 high, where W = 100 x the frame aspect. Strokes and colours come
// from the theme (the .halo and .ln groups in render.mjs).

const R = (n) => Math.round(n * 100) / 100;

/** A line with a solid head at (x2, y2). */
function arrow(x1, y1, x2, y2, { head = 9, dash = false } = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const w = head * 0.55;
  const d = dash ? ' stroke-dasharray="6 5"' : '';
  return (
    `<path fill="none"${d} d="M${R(x1)} ${R(y1)}L${R(bx)} ${R(by)}"/>` +
    `<path d="M${R(x2)} ${R(y2)}L${R(bx - uy * w)} ${R(by + ux * w)}L${R(bx + uy * w)} ${R(by - ux * w)}Z"/>`
  );
}

/** A curved arrow from (x1, y1) to (x2, y2), bent through (cx, cy). */
function curve(x1, y1, cx, cy, x2, y2, head = 9) {
  const dx = x2 - cx;
  const dy = y2 - cy;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const w = head * 0.55;
  return (
    `<path fill="none" d="M${R(x1)} ${R(y1)}Q${R(cx)} ${R(cy)} ${R(bx)} ${R(by)}"/>` +
    `<path d="M${R(x2)} ${R(y2)}L${R(bx - uy * w)} ${R(by + ux * w)}L${R(bx + uy * w)} ${R(by - ux * w)}Z"/>`
  );
}

/** Four corner arrows plus a dashed inner frame, for zooms. */
function zoom(W, inward) {
  const x0 = W * 0.3;
  const x1 = W * 0.7;
  const y0 = 30;
  const y1 = 70;
  const rect = `<rect fill="none" stroke-dasharray="4 4" x="${R(x0)}" y="${y0}" width="${R(x1 - x0)}" height="${y1 - y0}"/>`;
  const corners = [
    [W * 0.1, 16, x0 - 5, y0 - 6],
    [W * 0.9, 16, x1 + 5, y0 - 6],
    [W * 0.1, 84, x0 - 5, y1 + 6],
    [W * 0.9, 84, x1 + 5, y1 + 6],
  ];
  const arrows = corners.map(([ox, oy, ix, iy]) => (inward ? arrow(ox, oy, ix, iy, { head: 8 }) : arrow(ix, iy, ox, oy, { head: 8 })));
  return rect + arrows.join('');
}

/** SVG markup for a camera move, or '' for a locked-off shot or an unknown id. */
export function moveMarkup(id, W) {
  const cx = W / 2;
  switch (id) {
    case 'pan-right':
      return arrow(W * 0.2, 50, W * 0.8, 50);
    case 'pan-left':
      return arrow(W * 0.8, 50, W * 0.2, 50);
    case 'tilt-up':
      return arrow(cx, 80, cx, 20);
    case 'tilt-down':
      return arrow(cx, 20, cx, 80);
    case 'track-right':
      return arrow(W * 0.18, 80, W * 0.82, 80, { dash: true });
    case 'track-left':
      return arrow(W * 0.82, 80, W * 0.18, 80, { dash: true });
    case 'dolly-in':
      return arrow(W * 0.16, 85, W * 0.37, 56) + arrow(W * 0.84, 85, W * 0.63, 56);
    case 'dolly-out':
      return arrow(W * 0.37, 56, W * 0.16, 85) + arrow(W * 0.63, 56, W * 0.84, 85);
    case 'zoom-in':
      return zoom(W, true);
    case 'zoom-out':
      return zoom(W, false);
    case 'crane-up':
      return arrow(W * 0.86, 84, W * 0.86, 16, { dash: true }) + `<path fill="none" d="M${R(W * 0.8)} 84H${R(W * 0.92)}"/>`;
    case 'crane-down':
      return arrow(W * 0.86, 16, W * 0.86, 84, { dash: true }) + `<path fill="none" d="M${R(W * 0.8)} 16H${R(W * 0.92)}"/>`;
    case 'arc-right':
      return curve(W * 0.2, 74, cx, 104, W * 0.8, 74);
    case 'arc-left':
      return curve(W * 0.8, 74, cx, 104, W * 0.2, 74);
    case 'handheld': {
      const pts = [0.26, 0.33, 0.4, 0.47, 0.54, 0.61, 0.68, 0.74].map((f, i) => `${R(W * f)} ${i % 2 ? 57 : 43}`);
      return `<path fill="none" d="M${R(W * 0.2)} 50L${pts.join('L')}L${R(W * 0.8)} 50"/>`;
    }
    default:
      return '';
  }
}

/** Rule-of-thirds guides for an empty frame. */
export function guideMarkup(W) {
  const a = R(W / 3);
  const b = R((W * 2) / 3);
  const cx = R(W / 2);
  return (
    `<path d="M${a} 0V100M${b} 0V100M0 33.3H${R(W)}M0 66.7H${R(W)}"/>` +
    `<path class="cx" d="M${R(cx - 3)} 50H${R(cx + 3)}M${cx} 47V53"/>`
  );
}
