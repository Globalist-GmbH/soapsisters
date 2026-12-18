import { Liquid, Tag } from 'liquidjs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const theme = (...p) => path.join(root, 'theme', ...p);

const locale = JSON.parse(await readFile(theme('locales', 'de.default.json'), 'utf8'));
const settingsData = JSON.parse(await readFile(theme('config', 'settings_data.json'), 'utf8').catch(() => '{"current":{}}'));
const fixtures = JSON.parse(await readFile(path.join(root, 'preview', 'fixtures', 'products.json'), 'utf8'));

export function catalogue() {
  const products = {};
  for (const [handle, p] of Object.entries(fixtures.products)) {
    const variants = p.variants.map((v) => {
      const grams = Number((v.title.match(/(\d+)\s*g\b/) || [])[1]);
      const unit = grams ? { unit_price: Math.round((v.price * 1000) / grams), unit_price_measurement: { reference_value: 1, reference_unit: 'kg', quantity_value: grams, quantity_unit: 'g' } } : {};
      return { ...v, ...unit, available: v.available !== false };
    });
    products[handle] = {
      id: Number(`9${p.variants[0].id}`), handle, title: p.title, url: `/products/${handle}`, price: p.price, available: variants.some((v) => v.available),
      featured_image: p.image ? { src: `/assets/${p.image}`, width: p.width || 1000, height: p.height || 1000, alt: p.title } : null,
      variants,
      has_only_default_variant: p.variants.length === 1 && p.variants[0].title === 'Default Title',
      metafields: { soapsister: Object.fromEntries(['scent', 'colour', 'inci', 'natuerlich', 'pantone', 'masse', 'mousse_farbe'].map((k) => [k, p[k] ? { value: p[k] } : null])) },
      selected_or_first_available_variant: variants.find((v) => v.available) || variants[0],
    };
  }
  const collections = {};
  for (const [handle, c] of Object.entries(fixtures.collections)) {
    collections[handle] = { handle, title: c.title, url: c.url, products: c.products.map((h) => products[h]), products_count: c.products.length };
  }
  return { products, collections };
}

const shared = () => {
  const { products, collections } = catalogue();
  return {
    settings: settingsData.current,
    shop: { name: 'Soapsister', email: 'hello@soapsister.de' },
    request: { page_type: 'index' },
    routes: { root_url: '/', cart_url: '/cart', cart_add_url: '/cart/add', account_url: '/account', collections_url: '/collections/all' },
    cart: { item_count: 0 },
    collections, all_products: products,
  };
};

function resolveSettings(schemaSettings, values) {
  const { products, collections } = catalogue();
  for (const s of schemaSettings || []) {
    const v = values[s.id];
    if (typeof v !== 'string') continue;
    if (s.type === 'collection') values[s.id] = collections[v] || null;
    if (s.type === 'product') values[s.id] = products[v] || null;
  }
  return values;
}

function lookup(obj, key) {
  return key.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}

function splitSchema(source) {
  const m = source.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
  return { schema: m ? JSON.parse(m[1]) : {}, body: m ? source.replace(m[0], '') : source };
}

function defaultsFor(schema) {
  const settings = {};
  for (const s of schema.settings || []) if (s.id && 'default' in s) settings[s.id] = s.default;
  return settings;
}

function toBlocks(schemaBlocks, data) {
  const typeDefaults = Object.fromEntries((schemaBlocks || []).map((b) => [b.type, defaultsFor(b)]));
  const list = data.block_order
    ? data.block_order.map((id) => ({ id, ...data.blocks[id] }))
    : (data.blocks || []).map((b, i) => ({ id: `block-${i}`, ...b }));
  const typeSchema = Object.fromEntries((schemaBlocks || []).map((b) => [b.type, b.settings]));
  return list.map((b) => ({
    id: b.id, type: b.type, shopify_attributes: '',
    settings: resolveSettings(typeSchema[b.type], { ...typeDefaults[b.type], ...(b.settings || {}) }),
  }));
}

async function buildSection(name, id, data) {
  const { schema, body } = splitSchema(await readFile(theme('sections', `${name}.liquid`), 'utf8'));
  const preset = schema.default || (schema.presets && schema.presets[0]) || {};
  const src = data || preset;
  return {
    body: body.replace(/posted_successfully\?/g, 'posted_successfully'),
    section: {
      id, type: name,
      settings: resolveSettings(schema.settings, { ...defaultsFor(schema), ...(src.settings || {}) }),
      blocks: toBlocks(schema.blocks, src),
    },
  };
}

class SectionTag extends Tag {
  constructor(token, remainTokens, liquid) {
    super(token, remainTokens, liquid);
    this.name = token.args.trim().replace(/^['"]|['"]$/g, '');
  }
  *render(ctx, emitter) {
    const { body, section } = yield buildSection(this.name, this.name, null);
    const html = yield this.liquid.parseAndRender(body, { ...ctx.getAll(), section });
    emitter.write(`<div id="shopify-section-${this.name}" class="shopify-section">${html}</div>`);
  }
}

class FormTag extends Tag {
  constructor(token, remainTokens, liquid) {
    super(token, remainTokens, liquid);
    this.kind = (token.args.match(/^\s*['"]([a-z_]+)['"]/) || [])[1];
    this.cls = (token.args.match(/class:\s*['"]([^'"]+)['"]/) || [])[1];
    this.templates = [];
    const stream = this.liquid.parser.parseStream(remainTokens)
      .on('tag:endform', () => stream.stop())
      .on('template', (tpl) => this.templates.push(tpl))
      .on('end', () => { throw new Error('tag {% form %} not closed'); });
    stream.start();
  }
  *render(ctx, emitter) {
    const action = this.kind === 'product' ? '/cart/add' : '/contact#contact_form';
    emitter.write(`<form method="post" action="${action}" accept-charset="UTF-8"${this.cls ? ` class="${this.cls}"` : ''}>`);
    yield this.liquid.renderer.renderTemplates(this.templates, ctx, emitter);
    emitter.write('</form>');
  }
}

function makeEngine() {
  const liquid = new Liquid({
    root: [theme('snippets')], extname: '.liquid', jsTruthy: false, strictFilters: false, strictVariables: false,
  });
  liquid.registerTag('section', SectionTag);
  liquid.registerTag('form', FormTag);
  for (const name of ['stylesheet', 'javascript', 'schema']) {
    liquid.registerTag(name, class extends Tag {
      constructor(token, remainTokens, l) {
        super(token, remainTokens, l);
        this.tpls = [];
        const s = l.parser.parseStream(remainTokens)
          .on(`tag:end${name}`, () => s.stop())
          .on('template', (t) => this.tpls.push(t))
          .on('end', () => { throw new Error(`{% ${name} %} not closed`); });
        s.start();
        this.kind = name;
      }
      *render(ctx, emitter) {
        if (this.kind === 'schema') return;
        const inner = yield this.liquid.renderer.renderTemplates(this.tpls, ctx);
        emitter.write(this.kind === 'stylesheet' ? `<style>${inner}</style>` : `<script>${inner}</script>`);
      }
    });
  }
  liquid.registerFilter('asset_url', (f) => `/assets/${f}`);
  liquid.registerFilter('image_url', (img) => (typeof img === 'string' ? img : img && img.src) || '');
  liquid.registerFilter('img_tag', (src, alt) => `<img src="${src}" alt="${alt || ''}">`);
  liquid.registerFilter('t', (key) => lookup(locale, key) ?? `translation missing: ${key}`);
  liquid.registerFilter('money', (v) => (v == null || v === '' ? '' : `${(v / 100).toFixed(2).replace('.', ',')} €`));
  liquid.registerFilter('stylesheet_tag', (u) => `<link rel="stylesheet" href="${u}">`);
  liquid.registerFilter('script_tag', (u) => `<script src="${u}" defer></script>`);
  liquid.registerFilter('escape_once', (s) => String(s ?? ''));
  liquid.registerFilter('handleize', (s) => String(s ?? '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));

  // --- page templates (main-* sections): extra Shopify tags and filters ---
  // {% form %} for all form types; product, contact and customer keep the output above.
  const formActions = {
    cart: '/cart', customer_login: '/account/login', create_customer: '/account', recover_customer_password: '/account/recover',
    reset_customer_password: '/account/reset', activate_customer_password: '/account/activate', guest_login: '/account/login',
    storefront_password: '/password', localization: '/localization', new_comment: '/comments',
  };
  liquid.registerTag('form', class extends FormTag {
    constructor(token, remainTokens, l) {
      super(token, remainTokens, l);
      this.objExpr = (token.args.match(/^\s*['"][a-z_]+['"]\s*,\s*([a-z_][\w.]*)/) || [])[1];
      this.attrs = [...token.args.matchAll(/(\w+):\s*['"]([^'"]*)['"]/g)].filter(([, k]) => !['class', 'return_to'].includes(k)).map(([, k, v]) => ` ${k}="${v}"`).join('');
    }
    *render(ctx, emitter) {
      const outer = ctx.getSync(['form']) || {};
      const state = { posted_successfully: false, errors: null, ...outer };
      if (['product', 'contact', 'customer'].includes(this.kind) && !this.attrs) {
        ctx.push({ form: state });
        yield* super.render(ctx, emitter);
        ctx.pop();
        return;
      }
      let action = formActions[this.kind] || '/contact#contact_form';
      if (this.kind === 'product') action = '/cart/add';
      if (this.kind === 'customer_address') {
        const obj = this.objExpr ? yield this.liquid.evalValue(this.objExpr, ctx) : null;
        action = obj && obj.id ? `/account/addresses/${obj.id}` : '/account/addresses';
      }
      emitter.write(`<form method="post" action="${action}" accept-charset="UTF-8"${this.cls ? ` class="${this.cls}"` : ''}${this.attrs}>`);
      emitter.write(`<input type="hidden" name="form_type" value="${this.kind}"><input type="hidden" name="utf8" value="✓">`);
      ctx.push({ form: state });
      yield this.liquid.renderer.renderTemplates(this.templates, ctx, emitter);
      ctx.pop();
      emitter.write('</form>');
    }
  });
  // {% paginate list.path by n %}: slices the list in place and exposes `paginate`.
  liquid.registerTag('paginate', class extends Tag {
    constructor(token, remainTokens, l) {
      super(token, remainTokens, l);
      const m = token.args.match(/^\s*([\w.]+)\s+by\s+([\w.]+)/);
      if (!m) throw new Error(`bad paginate: ${token.args}`);
      [, this.listExpr, this.sizeExpr] = m;
      this.tpls = [];
      const s = l.parser.parseStream(remainTokens)
        .on('tag:endpaginate', () => s.stop())
        .on('template', (t) => this.tpls.push(t))
        .on('end', () => { throw new Error('{% paginate %} not closed'); });
      s.start();
    }
    *render(ctx, emitter) {
      const dot = this.listExpr.lastIndexOf('.');
      const parent = dot > 0 ? yield this.liquid.evalValue(this.listExpr.slice(0, dot), ctx) : null;
      const key = this.listExpr.slice(dot + 1);
      const list = (parent ? parent[key] : yield this.liquid.evalValue(this.listExpr, ctx)) || [];
      const size = Number(/^\d+$/.test(this.sizeExpr) ? this.sizeExpr : yield this.liquid.evalValue(this.sizeExpr, ctx)) || 12;
      const pages = Math.max(1, Math.ceil(list.length / size));
      const current = Math.min(pages, Math.max(1, Number(ctx.getSync(['current_page'])) || 1));
      const link = (n) => ({ title: String(n), url: `?page=${n}`, is_link: true });
      const paginate = {
        current_page: current, current_offset: (current - 1) * size, items: list.length, page_size: size, pages,
        previous: current > 1 ? link(current - 1) : null, next: current < pages ? link(current + 1) : null,
        parts: Array.from({ length: pages }, (_, i) => (i + 1 === current ? { title: String(i + 1), is_link: false } : link(i + 1))),
      };
      if (parent) parent[key] = list.slice((current - 1) * size, current * size);
      ctx.push({ paginate });
      yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter);
      ctx.pop();
      if (parent) parent[key] = list;
    }
  });
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  liquid.registerFilter('payment_button', () => '<div data-shopify="payment-button" class="shopify-payment-button"><button type="button" class="shopify-payment-button__button" disabled>Express-Kasse (Vorschau)</button></div>');
  liquid.registerFilter('default_errors', (errors) => {
    if (!errors) return '';
    const msgs = errors.messages ? Object.entries(errors.messages).map(([k, v]) => (k === 'form' ? v : `${(errors.translated_fields || {})[k] || k} ${v}`)) : [].concat(errors);
    return `<ul>${msgs.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`;
  });
  liquid.registerFilter('structured_data', (obj) => {
    if (!obj) return '{}';
    const v = obj.selected_or_first_available_variant || (obj.variants || [])[0] || {};
    return JSON.stringify({
      '@context': 'http://schema.org/', '@type': 'Product', name: obj.title, url: obj.url,
      image: obj.featured_image ? [obj.featured_image.src] : [],
      offers: (obj.variants || []).map((x) => ({ '@type': 'Offer', sku: x.sku || String(x.id), price: (x.price / 100).toFixed(2), priceCurrency: 'EUR', availability: `http://schema.org/${x.available ? 'InStock' : 'OutOfStock'}` })),
      sku: v.sku,
    }).replace(/</g, '\\u003c');
  });
  liquid.registerFilter('format_address', (a) => (a ? [`${a.first_name || ''} ${a.last_name || ''}`.trim(), a.company, a.address1, a.address2, `${a.zip || ''} ${a.city || ''}`.trim(), a.country].filter(Boolean).map(esc).join('<br>') : ''));
  liquid.registerFilter('shopify_asset_url', (f) => `/shopify/${f}`);
  liquid.registerFilter('image_tag', (src, ...opts) => `<img src="${esc(src)}" alt="">`);
  liquid.registerFilter('placeholder_svg_tag', (name, cls) => `<svg class="${esc(cls || '')}" aria-hidden="true" focusable="false" viewBox="0 0 10 10"></svg>`);
  liquid.registerFilter('format_code', (c) => String(c ?? ''));

  // --- round 2: form attributes from variables, article JSON-LD, payment icons ---
  // {% form 'product', item, id: fid, class: 'x' %}: non-literal attribute values are resolved from the context.
  const LiteralForm = liquid.tags.form;
  liquid.registerTag('form', class extends LiteralForm {
    constructor(token, remainTokens, l) {
      super(token, remainTokens, l);
      this.staticAttrs = this.attrs;
      this.varAttrs = token.args.split(',').slice(1)
        .map((part) => part.match(/^\s*([\w-]+):\s*([a-z_][\w.[\]]*)\s*$/i))
        .filter((m) => m && !['class', 'return_to'].includes(m[1]))
        .map(([, k, expr]) => [k, expr]);
    }
    *render(ctx, emitter) {
      let dynamic = '';
      for (const [k, expr] of this.varAttrs) {
        const v = yield this.liquid.evalValue(expr, ctx);
        if (v != null && v !== '') dynamic += ` ${k}="${esc(v)}"`;
      }
      this.attrs = this.staticAttrs + dynamic;
      yield* super.render(ctx, emitter);
    }
  });
  const productJson = liquid.filters.structured_data;
  liquid.registerFilter('structured_data', function (obj) {
    if (obj && obj.content !== undefined && !obj.variants) {
      return JSON.stringify({
        '@context': 'http://schema.org/', '@type': 'BlogPosting', headline: obj.title, url: obj.url,
        datePublished: obj.published_at, author: obj.author ? { '@type': 'Person', name: obj.author } : undefined,
        image: obj.image ? [obj.image.src] : undefined,
      }).replace(/</g, '\\u003c');
    }
    return productJson.call(this, obj);
  });
  liquid.registerFilter('payment_type_svg_tag', (type, ...opts) => {
    const cls = (opts.find((o) => Array.isArray(o) && o[0] === 'class') || [])[1] || '';
    return `<svg class="${esc(cls)}" data-payment="${esc(type)}" role="img" aria-labelledby="pi-${esc(type)}" viewBox="0 0 38 24" width="38" height="24"><title id="pi-${esc(type)}">${esc(type)}</title></svg>`;
  });
  // Shopify globals (settings, shop, routes, ...) are visible inside {% render %} snippets too.
  const parseAndRender = liquid.parseAndRender.bind(liquid);
  liquid.parseAndRender = (tpl, scope = {}, opts = {}) => {
    const globals = { ...(opts.globals || {}) };
    for (const k of ['settings', 'shop', 'routes', 'request', 'cart', 'collections', 'all_products', 'template', 'customer']) {
      if (scope[k] !== undefined) globals[k] = scope[k];
    }
    return parseAndRender(tpl, scope, { ...opts, globals });
  };
  return liquid;
}

export async function renderPage(templatePath, extra = {}) {
  const liquid = makeEngine();
  const tpl = JSON.parse(await readFile(path.join(root, templatePath), 'utf8'));
  const parts = [];
  for (const id of tpl.order) {
    const data = tpl.sections[id];
    const { body, section } = await buildSection(data.type, id, data);
    const html = await liquid.parseAndRender(body, { ...shared(), ...extra, section });
    parts.push(`<div id="shopify-section-${id}" class="shopify-section">${html}</div>`);
  }
  const layout = await readFile(theme('layout', `${tpl.layout || 'theme'}.liquid`), 'utf8');
  return liquid.parseAndRender(layout, {
    ...shared(),
    ...extra,
    content_for_layout: parts.join('\n'),
    content_for_header: '',
    page_title: 'Soapsister',
    template: 'index',
  });
}
