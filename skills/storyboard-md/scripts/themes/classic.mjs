// Classic: a studio production sheet. Boxed title block, condensed capitals,
// typewriter notes, black shot strips and red camera arrows.

const INK = '#141414';
const RED = '#c8261b';
const GREY = '#6b6b66';

export default {
  id: 'classic',
  label: 'Studio classic',
  mood: 'A studio production sheet: boxed title block, typewriter notes, black shot strips, red camera arrows.',
  fonts: ['Oswald:wght@400;500;600', 'Courier+Prime:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-classic{background:#fff;color:${INK};font-family:"Courier Prime","Courier New","Noto Sans Arabic","Noto Sans JP",ui-monospace,monospace;--halo:#fff;--arrow:${RED};--guide:#c4c4be;--a-sky:#ebeae5;--a-gr:#d9d8d2;--a-md:#b4b3ac;--a-ink:#33332f;--a-ac:#d9594e;--a-lt:#fbfbf8}
.theme-classic .tb{border:.5mm solid ${INK};gap:0}
.theme-classic .tb-main{flex:1;padding:0 4mm;border-inline-end:.3mm solid ${INK}}
.theme-classic .tb-title{font-family:"Oswald","Arial Narrow",sans-serif;font-weight:600;font-size:17pt;line-height:1.15;text-transform:uppercase;letter-spacing:.03em}
.theme-classic .tb-client{font-size:7.5pt;letter-spacing:.14em;text-transform:uppercase;color:${GREY};margin-top:.6mm}
.theme-classic .tb-meta{gap:0;align-self:stretch}
.theme-classic .tb-meta>div{display:flex;flex-direction:column;justify-content:center;padding:0 4mm;border-inline-end:.3mm solid ${INK}}
.theme-classic .tb-meta dt{font-family:"Oswald",sans-serif;font-weight:500;font-size:5.8pt;letter-spacing:.2em;text-transform:uppercase;color:${GREY}}
.theme-classic .tb-meta dd{font-weight:700;font-size:9.5pt;margin-top:.6mm}
.theme-classic .tb-page{background:${INK};color:#fff;padding:0 5mm;min-width:27mm;align-items:center}
.theme-classic .pg{font-family:"Oswald",sans-serif;font-weight:600;font-size:15pt;letter-spacing:.04em}
.theme-classic .pg i{font-style:normal;font-weight:400;font-size:6.2pt;letter-spacing:.22em;text-transform:uppercase;opacity:.75;margin:0 .6mm}
.theme-classic .c-head{background:${INK};color:#fff;font-family:"Oswald","Arial Narrow",sans-serif;font-weight:500;font-size:1.08em;letter-spacing:.04em;padding:0 1.8mm}
.theme-classic .c-head .sc::before{content:"SC ";font-weight:400;opacity:.7}
.theme-classic .c-head .sc+.sh::before{content:" / ";opacity:.5}
.theme-classic .c-no{font-weight:600}
.theme-classic .c-size{border:.25mm solid #fff;padding:0 1.2mm;font-size:.92em;line-height:1.5}
.theme-classic .c-size small{display:none}
.theme-classic .c-dur{font-weight:600}
.theme-classic .c-run{opacity:.65;font-weight:400}
.theme-classic .c-run i{font-style:normal;font-size:.72em;letter-spacing:.14em;text-transform:uppercase;margin-inline-end:.6mm}
.theme-classic .row>.side>.c-head{margin-bottom:1.6mm}
.theme-classic .row>.side>.c-head .c-size small{display:inline;font-size:.84em;font-weight:400;opacity:.85}
.theme-classic .frame{background:#f4f4f1;border:.4mm solid ${INK}}
.theme-classic .cell:not(.row) .frame{border-top:0}
.theme-classic .f-move{inset-inline-end:0;bottom:0;background:${INK};color:#fff;font-family:"Oswald",sans-serif;font-size:.84em;letter-spacing:.1em;text-transform:uppercase;padding:.3mm 1.6mm}
.theme-classic .cap{margin-top:1.4mm;line-height:1.28}
.theme-classic .cap .a{font-weight:400}
.theme-classic .lb{font-family:"Oswald",sans-serif;font-weight:500;font-size:.8em;letter-spacing:.14em;color:${RED};text-transform:uppercase}
.theme-classic .cap .d{font-style:italic}
.theme-classic .cap .s{color:${GREY}}
.theme-classic .nt{line-height:1.32}
.theme-classic .nt>div{display:grid;grid-template-columns:15mm 1fr;column-gap:2mm;padding:1mm 0;border-top:.2mm solid #cfcfc9}
.theme-classic .nt dd{min-width:0}
.theme-classic .nt .d dd{font-style:italic}
.theme-classic .nt .m dd{color:${RED};font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.theme-classic .ft{border-top:.3mm solid ${INK};font-size:7.2pt;letter-spacing:.06em;text-transform:uppercase;padding-top:.6mm}
.theme-classic .ft b{font-weight:700}
`,
};
