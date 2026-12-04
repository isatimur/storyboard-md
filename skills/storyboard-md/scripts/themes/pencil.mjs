// Pencil: an animation board. Cool grey paper, hand lettering, sketchy frames
// with blue-pencil guides, scene bubbles and red-pencil camera arrows.

const GRAPHITE = '#2b2f36';
const BLUE = '#8fb7ea';
const RED = '#d8402a';

export default {
  id: 'pencil',
  label: 'Animation pencil',
  mood: 'An animator’s board: hand lettering, sketchy frames, blue-pencil guides, red-pencil arrows.',
  fonts: ['Caveat:wght@500;700', 'Patrick+Hand'],
  css: `
.theme-pencil{background:#f2f4f2;background-image:radial-gradient(circle at 1px 1px,#dfe3df .45px,transparent .6px);background-size:4mm 4mm;color:${GRAPHITE};font-family:"Patrick Hand","Comic Sans MS","Noto Sans Arabic","Noto Sans JP",sans-serif;--halo:#f2f4f2;--arrow:${RED};--guide:${BLUE};--a-sky:#f4f7fb;--a-gr:#e2e9f1;--a-md:#bfd3ec;--a-ink:#4a525e;--a-ac:#ee8a78;--a-lt:#ffffff}
.theme-pencil .tb{border-bottom:.45mm solid ${GRAPHITE};padding-bottom:1.2mm;align-items:flex-end;border-radius:0 0 2mm 6mm / 0 0 .8mm 1mm}
.theme-pencil .tb-main{flex:1}
.theme-pencil .tb-title{font-family:"Caveat","Patrick Hand",cursive;font-weight:700;font-size:25pt;line-height:1}
.theme-pencil .tb-client{font-size:9.5pt;color:#5c626b;margin-top:.4mm}
.theme-pencil .tb-meta{gap:5.5mm;padding-bottom:.4mm}
.theme-pencil .tb-meta>div{display:flex;flex-direction:column}
.theme-pencil .tb-meta dt{font-size:7pt;letter-spacing:.1em;text-transform:uppercase;color:${BLUE};filter:saturate(1.7) brightness(.82)}
.theme-pencil .tb-meta dd{font-family:"Caveat",cursive;font-weight:700;font-size:13.5pt;line-height:1;border-bottom:.3mm dashed ${GRAPHITE}}
.theme-pencil .tb-page{padding-bottom:.4mm}
.theme-pencil .pg{font-family:"Caveat",cursive;font-weight:700;font-size:16pt;line-height:1;border:.45mm solid ${GRAPHITE};border-radius:50% 46% 52% 48%/58% 50% 54% 46%;padding:.8mm 4.5mm .4mm}
.theme-pencil .pg i{font-style:normal;font-size:.75em;font-weight:500}
.theme-pencil .c-head{font-size:1.05em;gap:1.8mm}
.theme-pencil .c-no{font-family:"Caveat",cursive;font-weight:700;font-size:1.5em;line-height:1;border:.4mm solid ${GRAPHITE};border-radius:50% 44% 52% 46%/54% 48% 50% 46%;padding:.5mm 2mm .1mm;min-width:6mm;text-align:center}
.theme-pencil .c-no .sc::after{content:"·";margin:0 .6mm}
.theme-pencil .c-size{font-family:"Caveat",cursive;font-weight:700;font-size:1.4em;letter-spacing:.04em;color:${RED}}
.theme-pencil .c-size small{display:none}
.theme-pencil .c-dur{font-family:"Caveat",cursive;font-weight:700;font-size:1.4em}
.theme-pencil .c-run{color:#69707a;font-size:.95em}
.theme-pencil .c-run i{font-style:normal;margin-inline-end:.8mm;color:#8a9099}
.theme-pencil .row>.side>.c-head .c-size small{display:inline;font-family:"Patrick Hand",sans-serif;font-size:.62em;font-weight:400;color:#5c626b;letter-spacing:0}
.theme-pencil .nt .m dd{font-family:"Caveat",cursive;font-weight:700;font-size:1.3em;line-height:1.05;color:${RED}}
.theme-pencil .frame{background:#fff;border:.5mm solid ${GRAPHITE};border-radius:1.6mm .8mm 1.4mm .9mm/.9mm 1.5mm .8mm 1.4mm;box-shadow:.7mm .8mm 0 -.1mm #dfe3df}
.theme-pencil .f-move{inset-inline-start:1.5mm;bottom:1mm;font-family:"Caveat",cursive;font-weight:700;font-size:1.35em;color:${RED};text-shadow:0 0 1.2mm #fff,0 0 1.2mm #fff}
.theme-pencil .cap{margin-top:1.8mm;line-height:1.22}
.theme-pencil .cap .d{font-family:"Caveat",cursive;font-weight:700;font-size:1.28em;line-height:1.05}
.theme-pencil .cap .s{color:#5c626b}
.theme-pencil .lb{font-size:.72em;letter-spacing:.12em;text-transform:uppercase;color:${RED}}
.theme-pencil .nt{line-height:1.26}
.theme-pencil .nt>div{display:grid;grid-template-columns:15mm 1fr;column-gap:2mm;padding:.9mm 0;border-bottom:.25mm dashed #b4bbc4}
.theme-pencil .nt dd{min-width:0}
.theme-pencil .nt .d dd{font-family:"Caveat",cursive;font-weight:700;font-size:1.3em;line-height:1.05}
.theme-pencil .ft{font-size:8.2pt;color:#5c626b;border-top:.3mm dashed #aab1ba;padding-top:.6mm}
.theme-pencil .ft b{font-family:"Caveat",cursive;font-size:1.3em;color:${GRAPHITE}}
`,
};
