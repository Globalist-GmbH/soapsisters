import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage, catalogue } from './shopify.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4' };

// In-memory cart that mimics Shopify's AJAX cart API closely enough for the preview.
const lines = [];
function variantById(id) {
  for (const p of Object.values(catalogue().products)) {
    const v = p.variants.find((x) => String(x.id) === String(id));
    if (v) return { p, v };
  }
  return null;
}
function cartJson() {
  const items = lines.map((l) => {
    const { p, v } = variantById(l.id);
    return {
      key: `${v.id}:preview`, id: v.id, variant_id: v.id, quantity: l.quantity,
      product_title: p.title, variant_title: v.title, url: p.url,
      image: p.featured_image ? p.featured_image.src : null,
      price: v.price, final_line_price: v.price * l.quantity,
      unit_price: v.unit_price, unit_price_measurement: v.unit_price_measurement,
    };
  });
  return { currency: 'EUR', item_count: items.reduce((n, i) => n + i.quantity, 0), total_price: items.reduce((n, i) => n + i.final_line_price, 0), items };
}
const body = (req) => new Promise((resolve) => { let s = ''; req.on('data', (c) => { s += c; }); req.on('end', () => resolve(s)); });
const json = (res, data, status = 200) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)); };

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(await renderPage('theme/templates/index.json'));
    }
    const productMatch = url.pathname.match(/^\/products\/([\w-]+)$/);
    if (productMatch && catalogue().products[productMatch[1]]) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(await renderPage('theme/templates/product.json', { product: catalogue().products[productMatch[1]], template: { name: 'product' } }));
    }
    if (url.pathname === '/password' || url.pathname === '/launch') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(await renderPage('theme/templates/password.json', { shop: { name: 'Soapsister', password_message: '' }, template: { name: 'password' } }));
    }
    if (url.pathname === '/cart') {
      const items = lines.map((l, i) => {
        const { p, v } = variantById(l.id);
        return { key: `${v.id}:preview`, id: v.id, url: `${p.url}?variant=${v.id}`, title: `${p.title} - ${v.title}`, product_title: p.title, variant_title: v.title === 'Default Title' ? null : v.title, image: p.featured_image, quantity: l.quantity, final_price: v.price, original_price: v.price, final_line_price: v.price * l.quantity, original_line_price: v.price * l.quantity, unit_price: v.unit_price, unit_price_measurement: v.unit_price_measurement, url_to_remove: `/cart/change?line=${i + 1}&quantity=0`, product: p, variant: v, product_has_only_default_variant: p.has_only_default_variant };
      });
      const total = items.reduce((n, i) => n + i.final_line_price, 0);
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(await renderPage('theme/templates/cart.json', { cart: { item_count: items.reduce((n, i) => n + i.quantity, 0), items, total_price: total, items_subtotal_price: total, original_total_price: total }, template: { name: 'cart' } }));
    }
    // Shopify cart permalink (/cart/<variant>:<qty>,...) jumps straight to checkout; the preview shows a stand-in page.
    const permalink = url.pathname.match(/^\/cart\/(\d+:\d+(?:,\d+:\d+)*)$/);
    if (permalink || url.pathname === '/checkout') {
      const pairs = permalink ? permalink[1].split(',').map((s) => s.split(':')) : lines.map((l) => [l.id, l.quantity]);
      const rows = pairs.map(([id, q]) => ({ hit: variantById(id), q: Number(q) })).filter((r) => r.hit);
      const li = rows.map(({ hit: { p, v }, q }) => `<li>${q} x ${p.title}${v.title === 'Default Title' ? '' : ` ${v.title}`}</li>`).join('');
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Kasse (Vorschau)</title><body style="font:16px system-ui;padding:24px"><h1>Kasse (Vorschau)</h1><p>Im Live-Shop geht es hier direkt zur Shopify-Kasse mit:</p><ul>${li}</ul><p><a href="javascript:history.back()">Zurück</a></p>`);
    }
    if (url.pathname === '/cart.js') return json(res, cartJson());
    if (url.pathname === '/cart/add.js' && req.method === 'POST') {
      const raw = await body(req);
      const params = new URLSearchParams(raw);
      const wanted = [];
      for (let i = 0; params.has(`items[${i}][id]`); i++) wanted.push({ id: params.get(`items[${i}][id]`), quantity: Number(params.get(`items[${i}][quantity]`) || 1) });
      if (!wanted.length) wanted.push({ id: params.get('id'), quantity: Number(params.get('quantity') || 1) });
      if (wanted.some((w) => !variantById(w.id))) return json(res, { status: 422, message: 'Cart Error', description: 'Dieser Artikel ist gerade nicht verfügbar.' }, 422);
      for (const w of wanted) {
        const line = lines.find((l) => String(l.id) === String(w.id));
        if (line) line.quantity += w.quantity; else lines.push({ id: w.id, quantity: w.quantity });
      }
      const all = cartJson().items;
      const out = wanted.map((w) => all.find((i) => String(i.id) === String(w.id)));
      return json(res, wanted.length > 1 || params.has('items[0][id]') ? { items: out } : out[0]);
    }
    if (url.pathname === '/cart/change.js' && req.method === 'POST') {
      const { id, quantity } = JSON.parse(await body(req));
      const i = lines.findIndex((l) => `${l.id}:preview` === id);
      if (i >= 0) { if (quantity <= 0) lines.splice(i, 1); else lines[i].quantity = quantity; }
      return json(res, cartJson());
    }
    if (url.pathname.startsWith('/assets/')) {
      const file = path.join(root, 'theme', path.normalize(url.pathname).replace(/^(\.\.[/\\])+/, ''));
      if (!file.startsWith(path.join(root, 'theme', 'assets'))) throw new Error('bad path');
      const data = await readFile(file).catch(() => null);
      if (!data) return res.writeHead(404).end('not found');
      res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
      return res.end(data);
    }
    res.writeHead(404).end('not found');
  } catch (e) {
    if (res.headersSent) return res.end();
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(e.stack || e));
  }
}).listen(4173, () => console.log('Vorschau: http://localhost:4173'));
