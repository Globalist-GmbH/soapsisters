// Builds one self-contained HTML file of a preview page to hand around as inspiration.
// Usage: node export.mjs <query|/path> <outfile>   e.g. node export.mjs seite=buehne ../export/x.html, node export.mjs /products/duschmousse-lollipop ../export/pdp.html
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'theme');
const types = { '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const [query = '', out] = process.argv.slice(2);

const dataUri = async (url) => {
  const file = path.join(root, decodeURIComponent(url.replace(/^\/|[?#].*$/g, '')));
  return `data:${types[path.extname(file)] || 'application/octet-stream'};base64,${(await readFile(file)).toString('base64')}`;
};
const replaceAsync = async (s, re, fn) => {
  const parts = await Promise.all([...s.matchAll(re)].map((m) => fn(...m)));
  let i = 0;
  return s.replace(re, () => parts[i++]);
};
const inlineUrls = (s) => replaceAsync(s, /\/assets\/[^"'()\s,]+/g, (u) => dataUri(u));

let html = await (await fetch(query.startsWith('/') ? `http://localhost:4173${query}` : `http://localhost:4173/?${query}`)).text();
html = await replaceAsync(html, /<link rel="stylesheet" href="(\/assets\/[^"]+)"[^>]*>/g, async (_, href) => `<style>${await inlineUrls(await readFile(path.join(root, href), 'utf8'))}</style>`);
html = html.replace(/<script[^>]*src="\/assets\/theme\.js"[^>]*><\/script>/, '');
html = await inlineUrls(html);
html = html.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n  <meta name="viewport"');
html = html.replace(/(<body[^>]*>)/, `$1<div style="position:sticky;top:0;z-index:100;background:#1D1D1B;color:#EAEDE8;font:600 15px/1.4 'Barlow Condensed',Arial Narrow,sans-serif;padding:10px 16px;text-align:center">Entwurf (Vorschau). Kein echter Shop: Preise sind Beispielwerte, Warenkorb und Formulare sind abgeschaltet.</div>`);
html = html.replace('</body>', '<script>document.addEventListener("submit",function(e){e.preventDefault();});document.querySelectorAll("[data-cart-open]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();});});</script></body>');
await writeFile(out, html);
console.log(out, Math.round(html.length / 1024) + ' KB', 'left /assets refs:', (html.match(/\/assets\//g) || []).length);
