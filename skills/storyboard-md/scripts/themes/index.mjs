// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import classic from './classic.mjs';
import pencil from './pencil.mjs';
import clean from './clean.mjs';
import noir from './noir.mjs';
import social from './social.mjs';

export const THEMES = Object.fromEntries([classic, pencil, clean, noir, social].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'classic';
