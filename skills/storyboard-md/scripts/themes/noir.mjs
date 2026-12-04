// Noir: a film board on black. Didone italic title, condensed grotesk notes,
// brass numerals, hairline double frames and amber camera arrows.

const BRASS = '#c9a45c';
const PAPER = '#e9e5db';
const AMBER = '#ffb81f';

export default {
  id: 'noir',
  label: 'Noir film',
  mood: 'A film board on black: Didone title, brass numerals, hairline frames, amber camera arrows.',
  fonts: ['Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,700;1,6..96,500;1,6..96,700', 'IBM+Plex+Sans+Condensed:ital,wght@0,400;0,500;0,600;1,400'],
  css: `
.theme-noir{background:#0d0d0e;color:${PAPER};font-family:"IBM Plex Sans Condensed","Arial Narrow","Noto Sans Arabic","Noto Sans JP",sans-serif;--halo:#000;--arrow:${AMBER};--guide:#3b3a38;--a-sky:#3d3d45;--a-gr:#26262b;--a-md:#56565f;--a-ink:#0b0b0c;--a-ac:${AMBER};--a-lt:#b9b2a0}
.theme-noir .tb{align-items:center;border-top:.3mm solid ${BRASS};border-bottom:.3mm solid ${BRASS};padding:0 1mm;position:relative}
.theme-noir .tb::after{content:"";position:absolute;inset:.9mm 0;border-top:.15mm solid #6a5a36;border-bottom:.15mm solid #6a5a36;pointer-events:none}
.theme-noir .tb-main{flex:1;padding-inline-start:3mm}
.theme-noir .tb-title{font-family:"Bodoni Moda","Didot","Playfair Display",Georgia,serif;font-style:italic;font-weight:700;font-size:19pt;line-height:1.15;letter-spacing:.005em}
.theme-noir .tb-client{font-size:7pt;letter-spacing:.24em;text-transform:uppercase;color:${BRASS};margin-top:.4mm}
.theme-noir .tb-meta{gap:6mm}
.theme-noir .tb-meta dt{font-size:5.8pt;letter-spacing:.24em;text-transform:uppercase;color:${BRASS}}
.theme-noir .tb-meta dd{font-size:9.5pt;font-weight:500;margin-top:.4mm}
.theme-noir .tb-page{padding-inline-end:3mm}
.theme-noir .pg{font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-weight:700;font-size:16pt;color:${BRASS}}
.theme-noir .pg i{font-family:"IBM Plex Sans Condensed",sans-serif;font-style:normal;font-weight:500;font-size:6pt;letter-spacing:.24em;text-transform:uppercase;color:${PAPER};opacity:.7;margin:0 .6mm}
.theme-noir .c-head{gap:2mm;font-size:1.02em}
.theme-noir .c-no{font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-weight:700;font-size:1.6em;line-height:1;color:${BRASS}}
.theme-noir .c-no .sc::after{content:"/";margin:0 .8mm;opacity:.5;font-style:normal}
.theme-noir .c-size{font-weight:600;letter-spacing:.2em;font-size:.9em}
.theme-noir .c-size small{display:none}
.theme-noir .c-dur{font-weight:600;color:${BRASS}}
.theme-noir .c-run{opacity:.6}
.theme-noir .c-run i{font-style:normal;font-size:.72em;letter-spacing:.16em;text-transform:uppercase;margin-inline-end:.6mm}
.theme-noir .row>.side>.c-head{margin-bottom:2mm;padding-bottom:1.2mm;border-bottom:.2mm solid #3b3a38}
.theme-noir .row>.side>.c-head .c-size small{display:inline;font-weight:400;letter-spacing:.04em;opacity:.7}
.theme-noir .nt .m dd{color:${AMBER};letter-spacing:.14em;text-transform:uppercase;font-size:.92em}
.theme-noir .frame{background:linear-gradient(160deg,#27272b,#17171a);box-shadow:0 0 0 .5mm #0d0d0e,0 0 0 .75mm #6d6757}
.theme-noir .cell:not(.row) .frame{margin:.9mm 0 0}
.theme-noir .f-move{inset-inline-start:2mm;bottom:1.6mm;font-size:.8em;letter-spacing:.2em;text-transform:uppercase;color:${AMBER};text-shadow:0 0 1.5mm #000,0 0 1.5mm #000}
.theme-noir .cap{margin-top:2.4mm;line-height:1.28}
.theme-noir .cap .d{font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-size:1.06em}
.theme-noir .cap .s{color:#a9a49a}
.theme-noir .lb{font-family:"IBM Plex Sans Condensed",sans-serif;font-style:normal;font-size:.7em;font-weight:600;letter-spacing:.2em;color:${BRASS}}
.theme-noir .nt{line-height:1.34}
.theme-noir .nt>div{display:grid;grid-template-columns:15mm 1fr;column-gap:2mm;padding:1.1mm 0;border-top:.2mm solid #2e2d2b}
.theme-noir .nt dd{min-width:0}
.theme-noir .nt .d dd{font-family:"Bodoni Moda",Georgia,serif;font-style:italic;font-size:1.06em}
.theme-noir .nt .s dd{color:#a9a49a}
.theme-noir .ft{border-top:.2mm solid #3b3a38;font-size:7pt;letter-spacing:.16em;text-transform:uppercase;color:#a9a49a;padding-top:.6mm}
.theme-noir .ft b{color:${BRASS};font-weight:600}
`,
};
