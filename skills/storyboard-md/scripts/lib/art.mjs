// Placeholder frame art: a flat SVG scene for a shot that has no image.
// The scene follows the shot: its size sets the framing (wide, medium, close),
// and keywords in the action text pick the set (street, water, rink, room),
// the props (cup, box, lamp, card, hand ...) and how many figures stand in it.
// Every shape is a fixed template. Document text only selects a template; it is
// never copied into the markup. Colours come from the theme (--a-sky, --a-gr,
// --a-md, --a-ink, --a-ac, --a-lt) through the classes in render.mjs.

const R = (n) => Math.round(n * 10) / 10;
const has = (re, text) => re.test(text);

/** A small stable number from the shot text, so scenes vary without randomness. */
function seedOf(text) {
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

const rect = (x, y, w, h, cls, rx = 0, extra = '') => `<rect class="${cls}" x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}"${rx ? ` rx="${R(rx)}"` : ''}${extra}/>`;
const circ = (x, y, r, cls, extra = '') => `<circle class="${cls}" cx="${R(x)}" cy="${R(y)}" r="${R(r)}"${extra}/>`;
const poly = (pts, cls, extra = '') => `<path class="${cls}" d="M${pts.map(([x, y]) => `${R(x)} ${R(y)}`).join('L')}Z"${extra}/>`;
const line = (d, cls) => `<path class="${cls}" d="${d}"/>`;
const dim = (n) => ` opacity="${n}"`;

/** What the action text talks about. */
function read(action) {
  const t = String(action || '').toLowerCase();
  const names = new Set();
  for (const w of t.match(/\b(barista|cyclist|dancers?|kitt|nora|figure|woman|man|girl|boy|child|person|commuters|crowd|people|skater|singer|driver|customer)\b/g) || []) names.add(w.replace(/s$/, ''));
  let figures = names.size;
  if (!figures && has(/\b(she|he|her|his|they|them|looks|smiles|steps|walks)\b/, t)) figures = 1;
  if (has(/dancers|commuters|crowd|people/, t)) figures = Math.max(figures, 3);
  const set = has(/\brink\b|dance floor|stage|mirrored/, t) ? 'rink'
    : has(/estuary|ferry|pier|harbou?r|\bsea\b|river|\blake\b|\bboat\b|\bdeck\b/, t) ? 'water'
    : has(/high street|\bstreet\b|shutter|town|\bcity\b/, t) ? 'street'
    : has(/\bhouse\b|heat pump|outside|\bhome\b/, t) && !has(/indoors|inside|\broom\b/, t) ? 'house'
    : has(/indoors|inside|\broom\b|radiator|\bshelf\b|\bdesk\b|\btable\b|counter|window|\bsill\b|kitchen|\bwall\b/, t) ? 'room'
    : 'studio';
  const props = [];
  const add = (name, re) => has(re, t) && props.push(name);
  add('card', /end card|diagram|caption|tagline|timetable|phone|screen|\bsign\b/);
  add('lamp', /\blamp\b/);
  add('machine', /\bfan\b|compressor|heat pump/);
  add('pipe', /\bpipe\b|refrigerant|\bbead\b/);
  add('cup', /\bcup\b|coffee|espresso|crema|\bmug\b|latte|steam|\bsip\b|portafilter/);
  add('box', /\bbox\b|\blid\b|tissue|sleeve|package/);
  add('ring', /magnet|\bring\b/);
  add('ripple', /reflection|shatter|ripple/);
  add('sparks', /spark|glitter|sparkle|confetti/);
  add('radiator', /radiator/);
  add('plant', /\bplant\b/);
  add('hand', /\bhands?\b|finger|\btap|tamp|slaps/);
  return {
    figures: Math.min(figures, 4),
    set,
    props,
    face: has(/\beyes?\b|cheek|\bface\b|smile|lips|\bsip\b/, t),
    eyes: has(/\beyes?\b/, t),
    glow: has(/glow|warm|neon|flood|lit\b|lights? (on|up)|fills the frame/, t),
    waves: has(/wavy|drift out|cold lines|steam/, t),
    dark: has(/dark|dusk|night|off\b|drop/, t),
    wheel: has(/wheel/, t),
  };
}

/* ---------- people ---------- */

/** A standing figure, feet at y = base. */
function standing(x, base, h) {
  const r = h * 0.085;
  const sh = base - h * 0.78;
  const sw = h * 0.15;
  const lw = h * 0.07;
  return (
    circ(x, base - h + r, r, 'ink') +
    rect(x - sw, sh, sw * 2, h * 0.38, 'ink', sw * 0.5) +
    rect(x - lw * 1.5, base - h * 0.5, lw * 1.2, h * 0.5, 'ink', lw * 0.4) +
    rect(x + lw * 0.3, base - h * 0.5, lw * 1.2, h * 0.5, 'ink', lw * 0.4)
  );
}

/** Head and shoulders, centred at x. The head has radius r and sits at cy. */
function bust(x, cy, r, o = {}) {
  const ry = r * 2.1;
  const body = `<ellipse class="${o.cls || 'ink'}" cx="${R(x)}" cy="${R(cy + r * 1.35 + ry)}" rx="${R(r * 2.5)}" ry="${R(ry)}"/>`;
  const neck = rect(x - r * 0.38, cy + r * 0.6, r * 0.76, r * 0.9, o.cls || 'ink');
  const head = `<ellipse class="${o.cls || 'ink'}" cx="${R(x)}" cy="${R(cy)}" rx="${R(r * 0.86)}" ry="${R(r)}"/>`;
  let face = '';
  if (o.eyes) {
    const ex = r * 0.4;
    const er = r * (o.big ? 0.24 : 0.2);
    face =
      `<ellipse class="lt" cx="${R(x - ex)}" cy="${R(cy - r * 0.08)}" rx="${R(er * 1.5)}" ry="${R(er)}"/><ellipse class="lt" cx="${R(x + ex)}" cy="${R(cy - r * 0.08)}" rx="${R(er * 1.5)}" ry="${R(er)}"/>` +
      circ(x - ex, cy - r * 0.08, er * 0.62, 'ac') + circ(x + ex, cy - r * 0.08, er * 0.62, 'ac');
  }
  return body + neck + head + face;
}

/** Spread n x-positions across the frame, with a small seeded shift. */
const spread = (n, W, seed, from = 0.28, to = 0.72) => Array.from({ length: n }, (_, i) => W * (n === 1 ? 0.3 + (seed % 5) * 0.1 : from + ((to - from) * i) / (n - 1)));

/* ---------- props ---------- */

function cup(cx, cy, k, steam) {
  const w = k * 0.42;
  const top = cy - k * 0.3;
  const bot = cy + k * 0.3;
  const s = steam
    ? [-0.14, 0, 0.14].map((dx, i) => line(`M${R(cx + dx * k)} ${R(top - k * 0.1)}q${R(k * 0.07)} ${R(-k * 0.12)} 0 ${R(-k * 0.22)}t0 ${R(-k * 0.22)}`, 'acs')).join('')
    : '';
  return (
    s +
    poly([[cx - w / 2, top], [cx + w / 2, top], [cx + w * 0.36, bot], [cx - w * 0.36, bot]], 'lt') +
    rect(cx - w / 2 - k * 0.03, top - k * 0.07, w + k * 0.06, k * 0.09, 'md', k * 0.03) +
    poly([[cx - w * 0.44, cy - k * 0.1], [cx + w * 0.44, cy - k * 0.1], [cx + w * 0.4, cy + k * 0.12], [cx - w * 0.4, cy + k * 0.12]], 'ac')
  );
}

function box(cx, cy, k, tissue) {
  const w = k * 0.9;
  const h = k * 0.5;
  return (
    (tissue ? poly([[cx - w * 0.34, cy - h * 0.5], [cx - w * 0.1, cy - h * 0.95], [cx + w * 0.08, cy - h * 0.55], [cx + w * 0.3, cy - h * 0.9], [cx + w * 0.4, cy - h * 0.5]], 'ac') : '') +
    rect(cx - w / 2, cy - h / 2, w, h, 'md', k * 0.02) +
    rect(cx - w / 2 - k * 0.04, cy - h / 2 - k * 0.1, w + k * 0.08, k * 0.13, 'lt', k * 0.02) +
    rect(cx - k * 0.06, cy - h / 2, k * 0.12, h, 'ac')
  );
}

function lamp(cx, cy, k) {
  return (
    circ(cx, cy - k * 0.12, k * 0.62, 'ac', dim(0.28)) +
    poly([[cx - k * 0.24, cy - k * 0.04], [cx + k * 0.24, cy - k * 0.04], [cx + k * 0.12, cy - k * 0.42], [cx - k * 0.12, cy - k * 0.42]], 'ink') +
    rect(cx - k * 0.025, cy - k * 0.04, k * 0.05, k * 0.4, 'ink') +
    `<ellipse class="md" cx="${R(cx)}" cy="${R(cy + k * 0.38)}" rx="${R(k * 0.22)}" ry="${R(k * 0.06)}"/>` +
    circ(cx, cy - k * 0.04, k * 0.07, 'ac')
  );
}

function card(cx, cy, k) {
  const w = k * 1.1;
  const h = k * 0.72;
  return (
    rect(cx - w / 2, cy - h / 2, w, h, 'lt', k * 0.04) +
    rect(cx - w * 0.38, cy - h * 0.3, w * 0.5, h * 0.14, 'ac', k * 0.02) +
    rect(cx - w * 0.38, cy - h * 0.02, w * 0.76, h * 0.07, 'md', k * 0.02) +
    rect(cx - w * 0.38, cy + h * 0.16, w * 0.6, h * 0.07, 'md', k * 0.02)
  );
}

function machine(cx, cy, k) {
  const blades = [0, 45, 90, 135].map((a) => `<ellipse class="ink" cx="${R(cx)}" cy="${R(cy)}" rx="${R(k * 0.26)}" ry="${R(k * 0.05)}" transform="rotate(${a} ${R(cx)} ${R(cy)})"/>`).join('');
  return rect(cx - k * 0.5, cy - k * 0.42, k, k * 0.84, 'md', k * 0.08) + circ(cx, cy, k * 0.32, 'lt') + blades + circ(cx, cy, k * 0.06, 'ac');
}

function pipe(cx, cy, k) {
  return (
    rect(cx - k * 0.85, cy - k * 0.24, k * 1.7, k * 0.48, 'md', k * 0.24) +
    rect(cx - k * 0.8, cy - k * 0.15, k * 1.6, k * 0.3, 'lt', k * 0.15) +
    circ(cx + k * 0.1, cy, k * 0.13, 'ac') +
    rect(cx - k * 0.07, cy - k * 0.05, k * 0.34, k * 0.06, 'ink', k * 0.03)
  );
}

function ring(cx, cy, k) {
  const dots = Array.from({ length: 8 }, (_, i) => circ(cx + Math.cos((i * Math.PI) / 4) * k * 0.4, cy + Math.sin((i * Math.PI) / 4) * k * 0.4, k * 0.05, 'ink')).join('');
  return circ(cx, cy, k * 0.52, 'md') + circ(cx, cy, k * 0.44, 'lt') + dots + circ(cx, cy, k * 0.2, 'md') + circ(cx, cy, k * 0.08, 'ac');
}

function ripple(cx, cy, k) {
  const rings = [1, 0.7, 0.4].map((f) => `<ellipse class="lts" cx="${R(cx)}" cy="${R(cy)}" rx="${R(k * 0.7 * f)}" ry="${R(k * 0.22 * f)}"/>`).join('');
  const crack = line(`M${R(cx)} ${R(cy - k * 0.4)}L${R(cx - k * 0.1)} ${R(cy - k * 0.1)}L${R(cx + k * 0.08)} ${R(cy + k * 0.05)}L${R(cx - k * 0.04)} ${R(cy + k * 0.38)}M${R(cx - k * 0.1)} ${R(cy - k * 0.1)}L${R(cx - k * 0.4)} ${R(cy)}M${R(cx + k * 0.08)} ${R(cy + k * 0.05)}L${R(cx + k * 0.4)} ${R(cy - k * 0.06)}`, 'inks');
  return rings + crack;
}

function sparks(cx, cy, k, W) {
  const pts = [[0, 0, 1], [-0.5, -0.28, 0.6], [0.52, -0.2, 0.7], [-0.3, 0.3, 0.5], [0.34, 0.34, 0.8], [0.04, -0.46, 0.45], [-0.72, 0.06, 0.4], [0.76, 0.12, 0.45]];
  return pts
    .map(([dx, dy, s]) => {
      const x = cx + dx * k;
      const y = cy + dy * k;
      const a = k * 0.12 * s;
      return `<path class="ac" d="M${R(x)} ${R(y - a * 2)}L${R(x + a * 0.5)} ${R(y - a * 0.5)}L${R(x + a * 2)} ${R(y)}L${R(x + a * 0.5)} ${R(y + a * 0.5)}L${R(x)} ${R(y + a * 2)}L${R(x - a * 0.5)} ${R(y + a * 0.5)}L${R(x - a * 2)} ${R(y)}L${R(x - a * 0.5)} ${R(y - a * 0.5)}Z"/>`;
    })
    .join('');
}

function radiator(cx, cy, k) {
  return rect(cx - k * 0.6, cy - k * 0.3, k * 1.2, k * 0.6, 'md', k * 0.04) + Array.from({ length: 7 }, (_, i) => rect(cx - k * 0.52 + i * k * 0.17, cy - k * 0.24, k * 0.08, k * 0.48, 'lt', k * 0.03)).join('');
}

function plant(cx, cy, k) {
  const leaf = (dx, dy, a) => `<ellipse class="ac" cx="${R(cx + dx * k)}" cy="${R(cy + dy * k)}" rx="${R(k * 0.1)}" ry="${R(k * 0.26)}" transform="rotate(${a} ${R(cx + dx * k)} ${R(cy + dy * k)})"/>`;
  return leaf(-0.18, -0.4, -28) + leaf(0.18, -0.4, 28) + leaf(0, -0.52, 0) + poly([[cx - k * 0.2, cy - k * 0.12], [cx + k * 0.2, cy - k * 0.12], [cx + k * 0.15, cy + k * 0.22], [cx - k * 0.15, cy + k * 0.22]], 'ink');
}

/** A hand: a palm with four fingers and a thumb. It points up and to the left. */
function hand(cx, cy, k, flip = 1) {
  const f = (i) => rect(cx + flip * (-k * 0.15 + i * k * 0.1) - k * 0.04, cy - k * (0.32 + (i === 1 || i === 2 ? 0.07 : 0)), k * 0.09, k * 0.34, 'ink', k * 0.045);
  return (
    rect(cx - k * 0.2, cy - k * 0.06, k * 0.4, k * 0.34, 'ink', k * 0.12) +
    [0, 1, 2, 3].map(f).join('') +
    `<ellipse class="ink" cx="${R(cx - flip * k * 0.24)}" cy="${R(cy + k * 0.06)}" rx="${R(k * 0.1)}" ry="${R(k * 0.05)}" transform="rotate(${flip * -35} ${R(cx - flip * k * 0.24)} ${R(cy + k * 0.06)})"/>`
  );
}

function drawProp(name, cx, cy, k, W, info) {
  switch (name) {
    case 'cup': return cup(cx, cy, k, true);
    case 'box': return box(cx, cy, k, has(/tissue/, info.raw));
    case 'lamp': return lamp(cx, cy, k);
    case 'card': return card(cx, cy, k);
    case 'machine': return machine(cx, cy, k);
    case 'pipe': return pipe(cx, cy, k);
    case 'ring': return ring(cx, cy, k);
    case 'ripple': return ripple(cx, cy, k);
    case 'sparks': return sparks(cx, cy, k, W) + (info.wheel ? circ(cx, cy + k * 0.5, k * 0.28, 'ink') + circ(cx, cy + k * 0.5, k * 0.1, 'md') : '');
    case 'radiator': return radiator(cx, cy, k);
    case 'plant': return plant(cx, cy, k);
    case 'hand': return hand(cx, cy, k);
    default: return '';
  }
}

/* ---------- sets ---------- */

function bokeh(W, seed, n = 7) {
  return Array.from({ length: n }, (_, i) => circ(W * (((seed >> i) % 9) / 10 + 0.07 + i * 0.1) % W, 18 + ((seed >> (i + 3)) % 40), 5 + ((seed >> (i + 1)) % 7), 'lt', dim(0.35))).join('');
}

function setting(kind, W, hz, o) {
  const sky = rect(0, 0, W, 100, 'sky');
  const ground = rect(0, hz, W, 100 - hz, 'gr');
  let art = '';
  if (kind === 'street') {
    let x = -2;
    let i = 0;
    while (x < W) {
      const w = 11 + ((o.seed >> i) % 9);
      const h = 18 + ((o.seed >> (i + 2)) % 26);
      art += rect(x, hz - h, w, h, i % 2 ? 'md' : 'ink', 0, i % 2 ? '' : dim(0.55));
      art += rect(x + w * 0.2, hz - h + 4, w * 0.22, 5, 'lt', 0, dim(0.7)) + rect(x + w * 0.58, hz - h + 4, w * 0.22, 5, 'lt', 0, dim(0.7));
      x += w + 1;
      i++;
    }
    art += rect(0, hz, W, 2.2, 'md') + line(`M${R(W * 0.1)} ${R(hz + (100 - hz) * 0.55)}H${R(W * 0.9)}`, 'lts');
    if (o.lanterns) art += [0.2, 0.5, 0.8].map((f) => line(`M${R(W * f)} ${R(hz - 40)}V${R(hz - 32)}`, 'inks') + circ(W * f, hz - 29, 3.2, 'ac')).join('');
  } else if (kind === 'water') {
    art += rect(0, hz, W, 100 - hz, 'md', 0, dim(0.85));
    art += [0.16, 0.3, 0.46, 0.66, 0.82].map((f, i) => line(`M${R(W * (f - 0.07))} ${R(hz + 5 + i * 5)}H${R(W * (f + 0.07))}`, 'lts')).join('');
    art += rect(0, hz - 6, W, 7, 'lt', 0, dim(0.35)) + rect(0, hz - 14, W, 6, 'lt', 0, dim(0.2));
    art += poly([[0, 100], [0, hz + 12], [W * 0.46, hz + 12], [W * 0.5, 100]], 'ink', dim(0.9)) + [0.08, 0.2, 0.32, 0.44].map((f) => rect(W * f, hz + 12, 2, 12, 'ink')).join('');
    art += poly([[W * 0.62, hz + 1], [W * 0.84, hz + 1], [W * 0.81, hz - 4], [W * 0.66, hz - 4]], 'ink', dim(0.8)) + circ(W * 0.7, hz - 7, 1.8, 'ac');
  } else if (kind === 'rink') {
    art += rect(0, hz - 34, W, 34, 'md', 0, dim(0.6));
    art += [0.08, 0.3, 0.52, 0.74].map((f) => poly([[W * f, hz - 32], [W * (f + 0.12), hz - 32], [W * (f + 0.08), hz - 2], [W * (f - 0.04), hz - 2]], 'lt', dim(0.35))).join('');
    art += `<ellipse class="lts" cx="${R(W / 2)}" cy="${R(hz + (100 - hz) * 0.5)}" rx="${R(W * 0.34)}" ry="${R((100 - hz) * 0.32)}"/>`;
  } else if (kind === 'room') {
    art += rect(0, hz, W, 100 - hz, 'gr') + rect(0, hz, W, 1.4, 'md');
    const ww = Math.min(W * 0.3, 34);
    art += rect(W * 0.62, 10, ww, 34, 'lt', 1, dim(0.8)) + rect(W * 0.62 + ww / 2 - 0.5, 10, 1, 34, 'md') + rect(W * 0.62, 26.5, ww, 1, 'md');
    art += rect(W * 0.08, hz - 22, W * 0.26, 2, 'md') + rect(W * 0.08, hz - 40, W * 0.26, 2, 'md');
  } else if (kind === 'house') {
    art += rect(0, hz, W, 100 - hz, 'gr');
    const cx = W * 0.5;
    const bw = Math.min(W * 0.62, 78);
    art += poly([[cx - bw * 0.58, hz - 26], [cx, hz - 48], [cx + bw * 0.58, hz - 26]], 'ink', dim(0.8)) + rect(cx - bw / 2, hz - 26, bw, 26, 'md');
    art += rect(cx - bw * 0.34, hz - 18, bw * 0.2, 10, o.dark ? 'ac' : 'lt') + rect(cx + bw * 0.14, hz - 18, bw * 0.2, 10, o.dark ? 'ac' : 'lt') + rect(cx - bw * 0.07, hz - 14, bw * 0.14, 14, 'ink');
  } else {
    art += rect(0, hz, W, 100 - hz, 'gr') + line(`M0 ${R(hz)}H${R(W)}`, 'lts');
  }
  return sky + ground + art;
}

/* ---------- composition ---------- */

const WIDE = new Set(['EWS', 'WS', 'AER']);
const TIGHT = new Set(['CU', 'ECU', 'INS', 'MCU']);

/** The inner SVG markup of the placeholder scene for one shot, W units wide and 100 high. */
export function artMarkup(shot, W) {
  const raw = String(shot?.action || '').toLowerCase();
  const info = { ...read(raw), raw };
  const size = typeof shot?.size === 'string' ? shot.size : '';
  const seed = seedOf(`${shot?.scene ?? ''}${shot?.shot ?? ''}${raw}`);
  const narrow = W < 80;
  const unit = Math.min(W, 140) / 100; // scale for frames that are narrower than wide
  const o = { seed, lanterns: has(/lantern/, raw), dark: info.dark };
  let out = '';
  const tight = TIGHT.has(size);
  const mainProp = info.props.find((p) => p !== 'hand' && p !== 'sparks') || (info.props.includes('sparks') ? 'sparks' : '');
  const hasHand = info.props.includes('hand');
  const wideShot = WIDE.has(size);
  const insert = size === 'INS' || ((size === 'CU' || size === 'ECU') && info.props.length > 0 && !info.face);

  if (insert) {
    // Insert and close detail: the prop (or a hand) fills the frame.
    out += rect(0, 0, W, 100, 'sky') + bokeh(W, seed, narrow ? 4 : 7) + rect(0, 70, W, 30, 'gr') + rect(0, 70, W, 1.4, 'md');
    const k = Math.min(W * 0.5, 62);
    const cx = W / 2;
    if (info.glow) out += circ(cx, 50, Math.min(W * 0.45, 60), 'ac', dim(0.2));
    if (mainProp) {
      out += drawProp(mainProp, cx, 54, k * (mainProp === 'pipe' ? 1 : 1.15), W, info);
      if (hasHand) out += hand(cx + k * 0.55, 80, k * 0.9, -1);
      if (info.props.includes('sparks') && mainProp !== 'sparks') out += sparks(cx, 42, k * 0.8, W);
    } else if (hasHand) {
      out += hand(cx - k * 0.2, 74, k * 1.1) + hand(cx + k * 0.5, 82, k * 0.9, -1) + (info.props.includes('sparks') ? sparks(cx, 36, k * 0.8, W) : '');
    } else {
      out += card(cx, 52, k);
    }
  } else if (tight) {
    // Close-up on a face.
    out += rect(0, 0, W, 100, 'sky') + bokeh(W, seed, narrow ? 4 : 7);
    const r = size === 'ECU' ? Math.min(30, W * 0.34) : size === 'MCU' ? Math.min(19, W * 0.22) : Math.min(25, W * 0.3);
    const cx = size === 'MCU' && mainProp ? W * 0.36 : W / 2;
    out += bust(cx, size === 'MCU' ? 44 : 48, r, { eyes: info.eyes || size === 'ECU' || size === 'CU', big: size !== 'MCU' });
    if (info.glow || info.props.includes('sparks')) out += sparks(cx + r * 0.9, 52, r * 1.1, W);
    if (size === 'MCU' && mainProp && mainProp !== 'sparks') out += drawProp(mainProp, W * 0.74, 78, 30 * Math.min(unit, 1.1), W, info);
    if (size === 'MCU' && hasHand && !mainProp) out += hand(W * 0.76, 86, 34 * Math.min(unit, 1.1), -1);
  } else if (size === 'OTS') {
    out += setting(info.set, W, 56, o);
    if (info.figures) out += bust(W * 0.62, 40, Math.min(8, W * 0.08), { cls: 'ink' });
    if (mainProp) out += drawProp(mainProp, W * 0.66, 58, 22, W, info);
    out += bust(W * 0.2, 66, Math.min(15, W * 0.2), {});
  } else if (size === 'POV') {
    out += setting(info.set, W, 58, o);
    if (info.figures) out += standing(W * 0.7, 80, Math.min(40, W * 0.5));
    if (mainProp) out += drawProp(mainProp, W * 0.36, 66, 24, W, info);
    // The opening the character looks through: a dark mask with a window cut out.
    const m = Math.max(5, W * 0.05);
    out += `<path class="ink" fill-rule="evenodd" d="M0 0H${R(W)}V100H0ZM${R(m)} ${R(m)}V${R(100 - m)}H${R(W - m)}V${R(m)}Z"/>` + rect(W / 2 - 1, m, 2, 100 - 2 * m, 'ink') + rect(m, 44, W - 2 * m, 2.4, 'ink');
  } else if (wideShot) {
    const aer = size === 'AER';
    const hz = aer ? 30 : size === 'EWS' ? 52 : 62;
    out += setting(info.set, W, hz, o);
    const base = aer ? hz + 30 : Math.min(96, hz + 24);
    const h = aer ? 7 : size === 'EWS' ? 12 : Math.min(36, W * 0.42);
    if (info.figures) spread(info.figures, W, seed).forEach((x) => (out += standing(x, base + ((seed + x) % 3), h * (0.9 + (x % 3) * 0.05))));
    if (mainProp) out += drawProp(mainProp, info.figures ? W * 0.74 : W * 0.5, aer ? hz + 40 : base - 6, aer ? 14 : Math.min(30, W * 0.2), W, info);
    if (info.props.includes('sparks') && mainProp !== 'sparks') out += sparks(W * 0.5, hz + 8, 30, W);
    if (info.glow && !info.props.includes('lamp')) out += circ(W * 0.5, hz - 4, W * 0.2, 'ac', dim(0.12));
  } else {
    // Medium, medium wide, two-shot, or no size: people from the waist up in front of the set.
    const hz = 60;
    out += setting(info.set, W, hz, o);
    const n = size === '2S' ? Math.max(2, Math.min(info.figures, 3)) : Math.min(info.figures, 3);
    const r = Math.min(n > 1 ? 10 : 12.5, W * (n > 1 ? 0.1 : 0.14));
    if (n) spread(n, W, seed, 0.3, 0.7).forEach((x, i) => (out += bust(n === 1 && mainProp ? W * 0.34 : x, 34 + (i % 2) * 3, r, {})));
    if (info.set === 'room' || info.props.includes('cup')) out += rect(0, 82, W, 18, 'md') + rect(0, 82, W, 1.2, 'lt', 0, dim(0.6));
    if (mainProp) out += drawProp(mainProp, n ? (n === 1 ? W * 0.72 : W * 0.5) : W * 0.5, n ? 72 : 56, n ? 26 : Math.min(44, W * 0.4), W, info);
    if (hasHand && !n) out += hand(W * 0.3, 78, 40 * Math.min(unit, 1.1));
    if (info.waves) out += [0.3, 0.46, 0.62].map((f) => line(`M${R(W * f)} 34q6 -7 0 -14t0 -14`, 'acs')).join('');
    if (info.glow) out += circ(W * 0.5, 50, W * 0.3, 'ac', dim(0.14));
    if (info.props.includes('sparks') && mainProp !== 'sparks') out += sparks(W * 0.5, 40, 30, W);
  }
  if (info.waves && wideShot) out += [0.18, 0.36, 0.54, 0.72].map((f) => line(`M${R(W * f)} 50q5 -6 0 -12t0 -12`, 'acs')).join('');
  return out;
}
