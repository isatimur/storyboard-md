// Paper sizes in millimetres. Storyboard sheets are always landscape.

export const PAPERS = {
  a4: { w: 297, h: 210, label: 'A4 landscape' },
  letter: { w: 279.4, h: 215.9, label: 'US Letter landscape' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
