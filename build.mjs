// Assemble l'outil en un seul fichier HTML autonome (bibliothèques et polices intégrées).
import fs from 'fs';
const nm = 'node_modules';
const fsrc = `${nm}/@fontsource`;
const b64 = p => fs.readFileSync(p).toString('base64');
const faces = [
  ['Public Sans', 400, `${fsrc}/public-sans/files/public-sans-latin-400-normal.woff`],
  ['Public Sans', 600, `${fsrc}/public-sans/files/public-sans-latin-600-normal.woff`],
  ['Public Sans', 700, `${fsrc}/public-sans/files/public-sans-latin-700-normal.woff`],
  ['Bricolage', 700, `${fsrc}/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff`],
  ['Bricolage', 800, `${fsrc}/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff`],
];
const fontData = {
  ps400: b64(faces[0][2]), ps600: b64(faces[1][2]), ps700: b64(faces[2][2]), br800: b64(faces[4][2]),
};
const fontFaces = faces.map(([f, w, p]) => `@font-face{font-family:'${f}';font-weight:${w};font-style:normal;font-display:swap;src:url(data:font/woff;base64,${b64(p)}) format('woff')}`).join('\n');
const safe = s => s.replace(/<\/script/gi, '<\\/script');
let html = fs.readFileSync('src/shell.html', 'utf8');
const rep = (k, v) => { html = html.split(k).join(v); };
rep('/*FONTFACES*/', fontFaces);
rep('/*CSS*/', fs.readFileSync('src/app.css', 'utf8'));
rep('/*PDFLIB*/', safe(fs.readFileSync(`${nm}/pdf-lib/dist/pdf-lib.min.js`, 'utf8')));
rep('/*FONTKIT*/', safe(fs.readFileSync(`${nm}/@pdf-lib/fontkit/dist/fontkit.umd.min.js`, 'utf8')));
{
  // décodeur des photos iPhone (HEIC) : heic-to, version compatible CSP, exposée en window.HeicTo
  let h = fs.readFileSync(`${nm}/heic-to/dist/csp/heic-to.min.js`, 'utf8');
  const tail = 'export{B as heicTo,v as isHeic};';
  if (!h.trimEnd().endsWith(tail)) throw new Error('heic-to : fin de fichier inattendue');
  h = h.trimEnd().slice(0, -tail.length);
  if (/\bimport\s*[{*(]|\bexport\s*[{*]/.test(h)) throw new Error('heic-to : import/export inattendu');
  rep('/*HEICTO*/', '/* heic-to 1.6.7 (LGPL-3.0, https://github.com/hoppergee/heic-to), libheif (LGPL-3.0, https://github.com/strukturag/libheif) */\n'
    + '(()=>{' + safe(h) + '\nwindow.HeicTo={heicTo:B,isHeic:v};})();');
}
rep('/*FONTDATA*/', JSON.stringify(fontData));
rep('/*APP*/', safe(fs.readFileSync('src/app.js', 'utf8')));
// version en ligne (public/index.html, servie par Cloudflare) et version à envoyer par mail (dist/)
fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/index.html', html);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/ACI_Fiche_dossier_LCB-FT.html', html);
console.log('public/index.html + dist/ACI_Fiche_dossier_LCB-FT.html', (html.length / 1024 / 1024).toFixed(2) + ' Mo');
