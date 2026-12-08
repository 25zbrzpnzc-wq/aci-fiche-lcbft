// Assemble l'outil en un seul fichier HTML autonome (bibliothèques et polices intégrées).
import fs from 'fs';
const nm = 'node_modules';
const fsrc = `${nm}/@fontsource`;
const b64 = p => fs.readFileSync(p).toString('base64');
// DA Registre : Source Sans 3 pour le texte, Marcellus pour les titres
const faces = [
  ['Source Sans', 400, `${fsrc}/source-sans-3/files/source-sans-3-latin-400-normal.woff`],
  ['Source Sans', 600, `${fsrc}/source-sans-3/files/source-sans-3-latin-600-normal.woff`],
  ['Source Sans', 700, `${fsrc}/source-sans-3/files/source-sans-3-latin-700-normal.woff`],
  ['Marcellus', 400, `${fsrc}/marcellus/files/marcellus-latin-400-normal.woff`],
];
const fontData = {
  ss400: b64(faces[0][2]), ss600: b64(faces[1][2]), ss700: b64(faces[2][2]), mc400: b64(faces[3][2]),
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
rep('/*LOGOB64*/', b64('src/logo_aci.png'));
rep('/*APP*/', safe(fs.readFileSync('src/app.js', 'utf8')));
// version en ligne (public/index.html, servie par Cloudflare) et version à envoyer par mail (dist/)
fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/index.html', html);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/ACI_Fiche_dossier_LCB-FT.html', html);
console.log('public/index.html + dist/ACI_Fiche_dossier_LCB-FT.html', (html.length / 1024 / 1024).toFixed(2) + ' Mo');
