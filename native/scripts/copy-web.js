// Builds native/www from the web app (../index.html) WITHOUT modifying it:
// the CDN font and html2canvas are swapped for bundled copies so the
// native app works fully offline.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), www = path.join(root, 'www');
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });

let html = fs.readFileSync(path.join(root, '..', 'index.html'), 'utf8');

const weights = [400, 600, 700, 900], subsets = {
  arabic: 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
};
let faces = '';
for (const w of weights) for (const s of Object.keys(subsets)) {
  const f = `cairo-${s}-${w}-normal.woff2`;
  fs.copyFileSync(path.join(root, 'node_modules/@fontsource/cairo/files', f), path.join(www, 'fonts', f));
  faces += `@font-face{font-family:'Cairo';font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${f}) format('woff2');unicode-range:${subsets[s]}}\n`;
}
fs.copyFileSync(path.join(root, 'node_modules/html2canvas/dist/html2canvas.min.js'), path.join(www, 'html2canvas.min.js'));

const fontRe = /<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=Cairo[^"]*" rel="stylesheet">/;
const h2cRe = /<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/html2canvas\/[^"]*"><\/script>/;
if (!fontRe.test(html) || !h2cRe.test(html)) { console.error('copy-web: CDN tags not found in ../index.html — update scripts/copy-web.js'); process.exit(1); }
html = html.replace(fontRe, `<style>\n${faces}</style>`).replace(h2cRe, '<script src="html2canvas.min.js"></script>');
fs.writeFileSync(path.join(www, 'index.html'), html);
console.log('copy-web: www/ built (offline fonts + html2canvas)');
