// Social: a vertical-video board. Dotted white page, wide rounded display type,
// chunky pills in pink, lemon and aqua, hard-shadow frames and pink arrows.

const INK = '#15121f';
const PINK = '#ff2e88';
const LEMON = '#ffe14d';
const AQUA = '#34e0d0';

export default {
  id: 'social',
  label: 'Vertical social',
  mood: 'A vertical-video board: wide display type, chunky pink, lemon and aqua pills, hard-shadow frames.',
  fonts: ['Unbounded:wght@500;700;800', 'Figtree:ital,wght@0,400;0,500;0,700;1,400'],
  css: `
.theme-social{background:#fff;background-image:radial-gradient(circle,#ffd3e5 .3mm,transparent .38mm);background-size:5mm 5mm;color:${INK};font-family:"Figtree","Avenir Next",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--halo:#fff;--arrow:${PINK};--guide:#ffb5d3;--a-sky:#fff0a0;--a-gr:#9aeee3;--a-md:#ffb3d3;--a-ink:#15121f;--a-ac:${PINK};--a-lt:#ffffff}
.theme-social .tb{align-items:center}
.theme-social .tb-main{flex:1}
.theme-social .tb-title{font-family:"Unbounded","Figtree",sans-serif;font-weight:800;font-size:15.5pt;line-height:1.2;letter-spacing:-.01em;text-transform:uppercase}
.theme-social .tb-client{display:inline-block;align-self:flex-start;background:${LEMON};border:.35mm solid ${INK};border-radius:99mm;font-size:7.4pt;font-weight:700;padding:.2mm 2.6mm;margin-top:.8mm}
.theme-social .tb-meta{gap:2.2mm}
.theme-social .tb-meta>div{background:#fff;border:.35mm solid ${INK};border-radius:2mm;padding:1mm 2.6mm;box-shadow:.7mm .7mm 0 ${INK}}
.theme-social .tb-meta dt{font-size:5.6pt;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${PINK}}
.theme-social .tb-meta dd{font-size:9pt;font-weight:700}
.theme-social .tb-page{margin-inline-start:1mm}
.theme-social .pg{background:${PINK};color:#fff;border:.35mm solid ${INK};border-radius:99mm;font-family:"Unbounded",sans-serif;font-weight:700;font-size:9.5pt;padding:1.6mm 4.4mm;box-shadow:.8mm .8mm 0 ${INK}}
.theme-social .pg i{font-style:normal;font-weight:500;font-size:.72em;text-transform:uppercase;letter-spacing:.06em}
.theme-social .c-head{gap:1.4mm;font-size:1.02em;padding-inline-end:1.4mm}
.theme-social .c-no{background:${LEMON};border:.3mm solid ${INK};border-radius:99mm;font-family:"Unbounded",sans-serif;font-weight:700;font-size:.9em;padding:.2mm 2mm;line-height:1.5}
.theme-social .c-no .sc::after{content:"·";margin:0 .8mm}
.theme-social .c-size{background:${AQUA};border:.3mm solid ${INK};border-radius:99mm;font-weight:700;padding:0 1.8mm;line-height:1.5;font-size:.88em}
.theme-social .c-size small{display:none}
.theme-social .c-dur{font-family:"Unbounded",sans-serif;font-weight:700;font-size:.88em}
.theme-social .c-run{color:#6a6577;font-weight:500;font-size:.9em}
.theme-social .c-run i{font-style:normal;font-size:.74em;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-inline-end:.6mm}
.theme-social .row>.side>.c-head{margin-bottom:2mm;flex-wrap:nowrap}
.theme-social .row>.side>.c-head .c-size small{display:inline;font-weight:500}
.theme-social .nt .m dd{color:${PINK};font-weight:700}
.theme-social .frame{background:#fffbe3;border:.5mm solid ${INK};border-radius:2.6mm;box-shadow:1.4mm 1.4mm 0 ${PINK}}
.theme-social .cell:not(.row) .frame{margin:.6mm 1.4mm 0 0}
.theme-social .f-move{inset-inline-start:2mm;top:2mm;background:${PINK};color:#fff;border:.25mm solid ${INK};border-radius:99mm;font-weight:700;font-size:.8em;padding:.2mm 2mm}
.theme-social .cap{margin-top:2.4mm;line-height:1.28}
.theme-social .cap .a{font-weight:500}
.theme-social .cap .s{color:#5d5870}
.theme-social .lb{font-size:.66em;font-weight:700;letter-spacing:.08em;background:${INK};color:#fff;border-radius:.8mm;padding:.1mm 1mm;margin-inline-end:1.2mm;font-style:normal;vertical-align:.1em}
.theme-social .nt{line-height:1.32}
.theme-social .nt>div{display:grid;grid-template-columns:16mm 1fr;column-gap:2mm;padding:1mm 0;align-items:start}
.theme-social .nt .lb{justify-self:start;margin:0}
.theme-social .nt dd{min-width:0;font-weight:500}
.theme-social .ft{font-size:7.4pt;font-weight:500;color:#5d5870;padding-top:.6mm}
.theme-social .ft b{font-family:"Unbounded",sans-serif;font-weight:700;color:${INK};font-size:.95em}
`,
};
