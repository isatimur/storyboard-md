// Clean: an agency board. White page, soft grey frames, one teal accent for the
// interface and orange for camera moves. Rounded, calm, easy to scan in a review.

const INK = '#15181d';
const MUTED = '#6a7078';
const TEAL = '#00a182';
const ORANGE = '#ff5a1f';

export default {
  id: 'clean',
  label: 'Agency clean',
  mood: 'A calm agency board: white page, soft rounded frames, teal labels, orange camera arrows.',
  fonts: ['Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800', 'DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400'],
  css: `
.theme-clean{background:#fff;color:${INK};font-family:"DM Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--halo:#fff;--arrow:${ORANGE};--guide:#cdd2d8;--a-sky:#e3e8ee;--a-gr:#cfd6de;--a-md:#aeb9c5;--a-ink:#38424e;--a-ac:#ff8a57;--a-lt:#f8fafb}
.theme-clean .tb{align-items:center;border-bottom:.3mm solid #e1e4e8;padding-bottom:2mm}
.theme-clean .tb-main{flex:1}
.theme-clean .tb-title{font-family:"Bricolage Grotesque","DM Sans",sans-serif;font-weight:800;font-size:19pt;line-height:1.1;letter-spacing:-.015em}
.theme-clean .tb-client{font-size:8.5pt;color:${MUTED};margin-top:.5mm}
.theme-clean .tb-meta{gap:7mm}
.theme-clean .tb-meta dt{font-size:6.2pt;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${MUTED}}
.theme-clean .tb-meta dd{font-size:9.5pt;font-weight:500;margin-top:.5mm}
.theme-clean .tb-page{background:${INK};color:#fff;border-radius:99mm;padding:1.8mm 5mm;align-items:center;font-size:9pt;font-weight:700}
.theme-clean .pg i{font-style:normal;font-weight:400;opacity:.65}
.theme-clean .c-head{font-size:1.04em;gap:1.6mm}
.theme-clean .c-no{background:${TEAL};color:#fff;font-weight:700;border-radius:1mm;padding:.2mm 1.8mm;line-height:1.5}
.theme-clean .c-no .sc::after{content:"·";margin:0 .8mm;opacity:.7}
.theme-clean .c-size{font-weight:700;border:.25mm solid ${INK};border-radius:99mm;padding:0 1.8mm;line-height:1.5;font-size:.9em}
.theme-clean .c-size small{display:none}
.theme-clean .c-dur{font-weight:700}
.theme-clean .c-run{color:${MUTED}}
.theme-clean .c-run i{font-style:normal;font-size:.74em;letter-spacing:.1em;text-transform:uppercase;margin-inline-end:.6mm}
.theme-clean .row>.side>.c-head{margin-bottom:2mm}
.theme-clean .row>.side>.c-head .c-size small{display:inline;font-weight:400;font-size:.88em;color:${MUTED}}
.theme-clean .nt .m dd{color:${ORANGE};font-weight:700}
.theme-clean .frame{background:#eef0f2;border-radius:1.6mm;box-shadow:inset 0 0 0 .25mm #dde0e4}
.theme-clean .cell:not(.row) .frame{margin-top:.6mm}
.theme-clean .f-move{inset-inline-start:1.6mm;top:1.6mm;background:${ORANGE};color:#fff;border-radius:99mm;font-size:.8em;font-weight:700;padding:.2mm 2mm}
.theme-clean .cap{margin-top:1.8mm;line-height:1.3}
.theme-clean .cap .d{font-style:italic}
.theme-clean .cap .s{color:${MUTED}}
.theme-clean .lb{font-size:.7em;font-weight:700;letter-spacing:.1em;color:${TEAL};font-style:normal}
.theme-clean .nt{line-height:1.34}
.theme-clean .nt>div{display:grid;grid-template-columns:15mm 1fr;column-gap:2mm;padding:1.1mm 0;border-top:.2mm solid #e6e8eb}
.theme-clean .nt dd{min-width:0}
.theme-clean .nt .d dd{font-style:italic}
.theme-clean .ft{border-top:.3mm solid #e1e4e8;font-size:7.4pt;color:${MUTED};padding-top:.6mm}
.theme-clean .ft b{color:${INK};font-weight:700}
`,
};
