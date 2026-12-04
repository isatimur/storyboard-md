// The vocabulary of a storyboard: frame formats, shot sizes, camera moves, layouts.

/** Frame aspect ratios, as width divided by height. */
export const FORMATS = {
  '16:9': 16 / 9,
  '2.39:1': 2.39,
  '9:16': 9 / 16,
  '1:1': 1,
  '4:3': 4 / 3,
};
export const FORMAT_IDS = Object.keys(FORMATS);
export const DEFAULT_FORMAT = '16:9';

/** Placeholder art for frames without an image: "auto" draws a themed scene, "none" leaves the frame empty. */
export const ART_MODES = ['auto', 'none'];

export const LAYOUTS = ['grid', 'rows'];
export const DEFAULT_LAYOUT = 'grid';
export const PER_PAGE = { min: 2, max: 9 };

/** Shot sizes: code to plain name. */
export const SIZES = {
  EWS: 'Extreme wide shot',
  WS: 'Wide shot',
  MWS: 'Medium wide shot',
  MS: 'Medium shot',
  MCU: 'Medium close-up',
  CU: 'Close-up',
  ECU: 'Extreme close-up',
  OTS: 'Over the shoulder',
  '2S': 'Two-shot',
  POV: 'Point of view',
  INS: 'Insert',
  AER: 'Aerial',
};
export const SIZE_IDS = Object.keys(SIZES);

/** Camera moves: id to label. Left and right are screen directions. */
export const MOVES = {
  static: 'Locked off',
  handheld: 'Handheld',
  'pan-left': 'Pan left',
  'pan-right': 'Pan right',
  'tilt-up': 'Tilt up',
  'tilt-down': 'Tilt down',
  'dolly-in': 'Dolly in',
  'dolly-out': 'Dolly out',
  'track-left': 'Track left',
  'track-right': 'Track right',
  'zoom-in': 'Zoom in',
  'zoom-out': 'Zoom out',
  'crane-up': 'Crane up',
  'crane-down': 'Crane down',
  'arc-left': 'Arc left',
  'arc-right': 'Arc right',
};
export const MOVE_IDS = Object.keys(MOVES);

/** How many shots fit a page when the document does not say. */
export function defaultPerPage(layout, format) {
  if (layout === 'rows') return format === '9:16' ? 4 : 3;
  return format === '9:16' ? 4 : 6;
}

const IMAGE_FILE = /^[^:?#\s][^:?#]*\.(png|jpe?g|gif|webp|avif|svg)$/i;
const IMAGE_URL = /^https?:\/\/[^\s"'<>]+$/i;
const IMAGE_DATA = /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/;

/**
 * An image source the page may load: http(s), a small image data URL, or a
 * relative file path. Anything else (javascript:, file:, odd text) is dropped.
 */
export function safeImage(value) {
  if (typeof value !== 'string') return '';
  const v = value.trim();
  if (IMAGE_URL.test(v) || IMAGE_DATA.test(v)) return v;
  if (IMAGE_FILE.test(v) && !v.startsWith('/') && !v.startsWith('\\') && !v.includes('..\\')) return v;
  return '';
}
