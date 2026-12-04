// Validate a storyboard document. Zero dependencies: this mirrors
// schema/storyboard-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { ART_MODES, FORMAT_IDS, LAYOUTS, PER_PAGE, SIZE_IDS, MOVE_IDS, safeImage } from './vocab.mjs';

export const LIMITS = { title: 120, client: 80, director: 80, version: 24, date: 40 };
export const SHOT_LIMITS = { scene: 12, shot: 12, action: 400, dialogue: 400, sound: 300 };
export const MAX_SHOTS = 200;
export const MAX_DURATION = 3600;
export const MAX_IMAGE = 262144;
export const REQUIRED = ['title', 'shots'];
const FIELDS = ['$schema', 'title', 'client', 'director', 'version', 'date', 'format', 'layout', 'perPage', 'guides', 'blanks', 'art', 'theme', 'paper', 'lang', 'shots'];
const SHOT_FIELDS = ['scene', 'shot', 'size', 'move', 'duration', 'action', 'dialogue', 'sound', 'image'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const isText = (v) => typeof v === 'string';
const isLabel = (v) => typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v));

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one JSON object'], warnings };
  }
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (!isText(doc.title) || doc.title.trim() === '') errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'client', 'director', 'version', 'date', 'format', 'layout', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && !isText(doc[key])) errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (isText(doc[key]) && charCount(doc[key]) > max) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  if (isText(doc.format) && !FORMAT_IDS.includes(doc.format)) errors.push(`"format" is "${doc.format}"; use one of: ${FORMAT_IDS.join(', ')}`);
  if (isText(doc.layout) && !LAYOUTS.includes(doc.layout)) errors.push(`"layout" is "${doc.layout}"; use one of: ${LAYOUTS.join(', ')}`);
  if (doc.art !== undefined && !ART_MODES.includes(doc.art)) errors.push(`"art" is ${JSON.stringify(doc.art)}; use one of: ${ART_MODES.join(', ')}`);
  if (isText(doc.theme) && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (isText(doc.paper) && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (isText(doc.lang) && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.perPage !== undefined && !(Number.isInteger(doc.perPage) && doc.perPage >= PER_PAGE.min && doc.perPage <= PER_PAGE.max)) {
    errors.push(`"perPage" must be a whole number from ${PER_PAGE.min} to ${PER_PAGE.max}`);
  }
  for (const key of ['guides', 'blanks']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'boolean') errors.push(`"${key}" must be true or false`);
  }

  if (!Array.isArray(doc.shots) || doc.shots.length === 0) {
    errors.push('"shots" is required and must be a list with at least one shot');
    return { errors, warnings };
  }
  if (doc.shots.length > MAX_SHOTS) errors.push(`"shots" has ${doc.shots.length} shots; the limit is ${MAX_SHOTS}`);

  let withDuration = 0;
  let withoutAction = 0;
  doc.shots.slice(0, MAX_SHOTS).forEach((shot, i) => {
    const at = `shots[${i}]`;
    if (!shot || typeof shot !== 'object' || Array.isArray(shot)) {
      errors.push(`${at} must be an object`);
      return;
    }
    for (const key of Object.keys(shot)) {
      if (!SHOT_FIELDS.includes(key)) errors.push(`${at}: unknown field "${key}" (allowed: ${SHOT_FIELDS.join(', ')})`);
    }
    for (const key of ['scene', 'shot']) {
      if (shot[key] === undefined) continue;
      if (!isLabel(shot[key])) errors.push(`${at}: "${key}" must be text or a number`);
      else if (charCount(String(shot[key])) > SHOT_LIMITS[key]) errors.push(`${at}: "${key}" is longer than ${SHOT_LIMITS[key]} characters`);
    }
    for (const key of ['action', 'dialogue', 'sound']) {
      if (shot[key] === undefined) continue;
      if (!isText(shot[key])) errors.push(`${at}: "${key}" must be text`);
      else if (charCount(shot[key]) > SHOT_LIMITS[key]) errors.push(`${at}: "${key}" has ${charCount(shot[key])} characters; the limit is ${SHOT_LIMITS[key]}`);
    }
    if (shot.size !== undefined && !SIZE_IDS.includes(shot.size)) errors.push(`${at}: "size" is ${JSON.stringify(shot.size)}; use one of: ${SIZE_IDS.join(', ')}`);
    if (shot.move !== undefined && !MOVE_IDS.includes(shot.move)) errors.push(`${at}: "move" is ${JSON.stringify(shot.move)}; use one of: ${MOVE_IDS.join(', ')}`);
    if (shot.duration !== undefined) {
      if (typeof shot.duration !== 'number' || !Number.isFinite(shot.duration) || shot.duration < 0 || shot.duration > MAX_DURATION) {
        errors.push(`${at}: "duration" must be a number of seconds from 0 to ${MAX_DURATION}`);
      } else withDuration++;
    }
    if (shot.image !== undefined) {
      if (!isText(shot.image)) errors.push(`${at}: "image" must be text`);
      else if (shot.image.length > MAX_IMAGE) errors.push(`${at}: "image" is longer than ${MAX_IMAGE} characters; link a file instead`);
      else if (!safeImage(shot.image)) errors.push(`${at}: "image" must be an http(s) URL, a base64 image data URL, or a relative path ending in .png, .jpg, .gif, .webp, .avif or .svg`);
    }
    if (!isText(shot.action) || shot.action.trim() === '') withoutAction++;
  });
  if (withDuration > 0 && withDuration < doc.shots.length) {
    warnings.push(`${doc.shots.length - withDuration} of ${doc.shots.length} shots have no "duration"; the running total counts them as 0 seconds`);
  }
  if (withoutAction > 0) warnings.push(`${withoutAction} of ${doc.shots.length} shots have no "action" text`);
  if (doc.layout === 'rows' && doc.perPage > 6) warnings.push('"rows" with more than 6 frames per page makes small frames; consider "grid"');
  return { errors, warnings };
}
