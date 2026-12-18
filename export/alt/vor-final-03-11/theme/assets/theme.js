(() => {
  const designMode = Boolean(window.Shopify && window.Shopify.designMode);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const keep = (s) => String(s).replace(/(\d) (g|kg|ml)\b/g, '$1\u00a0$2');
  let currency = 'EUR';
  const money = (cents) => new Intl.NumberFormat('de-DE', { style: 'currency', currency }).format(cents / 100);

  // Header height drives scroll-padding and sticky offsets.
  const headerWrap = document.getElementById('shopify-section-header');
  if (headerWrap && 'ResizeObserver' in window) {
    new ResizeObserver(() => document.documentElement.style.setProperty('--header-h', `${headerWrap.offsetHeight}px`)).observe(headerWrap);
  }

  // Entrances on the homepage only: heading, then text, then picture, once per element.
  if (!designMode && !still && document.body.dataset.template === 'index' && 'IntersectionObserver' in window) {
    const parts = 'h2, h3, p, .button, .card, .feelgood__panel, .howto__media, .brand__media, details';
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0 });
    document.querySelectorAll('main section:not(.hero-product):not(.hero-stage):not([data-cart-page])').forEach((section) => {
      section.querySelectorAll(parts).forEach((el, i) => {
        if (el.closest('.reveal')) return;
        el.classList.add('reveal');
        el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
        io.observe(el);
      });
    });
  }

  // Mobile menu: closes on link choice, Escape and outside clicks.
  document.querySelectorAll('.menu').forEach((menu) => {
    const summary = menu.querySelector('summary');
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.removeAttribute('open'); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.removeAttribute('open'); summary.focus(); } });
    document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.removeAttribute('open'); });
  });

  // Cookie settings: only offered when Shopify's privacy banner is installed.
  document.querySelectorAll('[data-cookie-settings]').forEach((btn) => {
    if (!(window.privacyBanner && window.privacyBanner.showPreferences)) { btn.hidden = true; return; }
    btn.addEventListener('click', () => window.privacyBanner.showPreferences());
  });

  // Cart drawer with AJAX add to cart. Without JS every form posts normally to /cart/add.
  const drawer = document.getElementById('cart-drawer');
  if (!drawer || designMode) return;
  currency = drawer.dataset.currency || currency;
  const cartPage = document.querySelector('[data-cart-page]');
  const backdrop = document.querySelector('.drawer-backdrop');
  const lines = drawer.querySelector('[data-cart-lines]');
  const status = document.querySelector('[data-cart-status]');
  const empty = drawer.querySelector('[data-cart-empty]');
  const foot = drawer.querySelector('[data-cart-foot]');
  const upsell = drawer.querySelector('[data-upsell]');
  const upsellList = drawer.querySelector('[data-upsell-list]');
  const upsellTitle = drawer.querySelector('[data-upsell-title]');
  const checkout = drawer.querySelector('[data-cart-checkout]');
  const setText = drawer.dataset.setText || '';
  const threshold = Number(drawer.dataset.threshold || 0) * Number((window.Shopify && Shopify.currency && Shopify.currency.rate) || 1);
  const background = () => ['shopify-section-announcement', 'shopify-section-header', 'main', 'shopify-section-footer'].map((id) => document.getElementById(id)).filter(Boolean);

  // Colour, kind (mousse, sponge, duck), product handle and photo-thumb image for every sellable variant, from cart-drawer.liquid.
  let catalogue = {};
  try { catalogue = JSON.parse((drawer.querySelector('[data-colour-map]') || {}).textContent || '{}'); } catch (err) { catalogue = {}; }
  const colourByVariant = new Map(Object.entries(catalogue).map(([id, v]) => [id, v.c]));
  document.querySelectorAll('[data-upsell-variant]').forEach((li) => {
    if (!colourByVariant.has(li.dataset.upsellVariant)) colourByVariant.set(li.dataset.upsellVariant, li.dataset.colour);
  });
  const info = (item) => {
    const v = catalogue[String(item.variant_id)] || {};
    return { c: colourByVariant.get(String(item.variant_id)) || item.colour || '', k: v.k || '', h: v.h || item.handle || '', t: v.t || '' };
  };
  const colourName = { pink: 'Rosa', grey: 'Weiß', blue: 'Blau' };
  const cards = upsellList ? [...upsellList.querySelectorAll('[data-upsell-variant]')] : [];
  let lastFocus = null;
  let busy = false;
  let lastAdded = [];
  // Variant ids whose line shows the one quiet confirmation "Hinzugefügt"; cleared on the next change or header open.
  let marked = [];

  const unitPrice = (item) => {
    const m = item.unit_price_measurement;
    if (!m || !item.unit_price) return '';
    return ` <span class="unit-price">(${money(item.unit_price)} / ${m.reference_value && m.reference_value !== 1 ? `${m.reference_value}&nbsp;` : ''}${esc(m.reference_unit)})</span>`;
  };
  const thumb = (src) => `${src}${src.includes('?') ? '&' : '?'}width=400`;

  const lineHtml = (item, fresh = false) => {
    const it = info(item);
    const name = esc(item.product_title);
    // Units stay lower case inside the micro role ("250 g", not "250 G"): .t-unit in base.css.
    const variant = item.variant_title && item.variant_title !== 'Default Title' ? `<span class="t-unit">${esc(keep(item.variant_title))}</span>` : '';
    const meta = [variant, it.c && it.k !== 'mousse' ? colourName[it.c] : ''].filter(Boolean).join(', ');
    const key = esc(item.key);
    const each = item.final_price != null ? item.final_price : item.price;
    return `
      <li class="cart-line cart-tint--${esc(it.c || 'grey')}${fresh ? ' is-new' : ''}" data-line="${key}">
        <a class="cart-line__media" href="${esc(item.url)}" tabindex="-1" aria-hidden="true">${it.t || item.image ? `<img src="${esc(it.t || thumb(item.image))}" alt="" width="400" height="400" loading="lazy">` : ''}</a>
        <div class="cart-line__info">
          ${fresh ? '<p class="cart-line__new t-micro">Hinzugefügt</p>' : ''}
          <a class="cart-line__name" href="${esc(item.url)}">${name}</a>
          ${meta ? `<p class="cart-line__meta">${meta}</p>` : ''}
          <p class="cart-line__each">${item.quantity > 1 ? `${money(each)} je Stück` : ''}${unitPrice(item)}</p>
        </div>
        <p class="cart-line__price">${money(item.final_line_price)}</p>
        <div class="cart-line__actions">
          <div class="qty" role="group" aria-label="Menge für ${name}">
            <button class="qty__btn" type="button" data-qty="${key}" data-dir="-" data-to="${item.quantity - 1}" aria-label="${item.quantity === 1 ? `${name} entfernen` : `Eins weniger: ${name}`}">−</button>
            <span class="qty__value">${item.quantity}<span class="visually-hidden"> Stück</span></span>
            <button class="qty__btn" type="button" data-qty="${key}" data-dir="+" data-to="${item.quantity + 1}" aria-label="Eins mehr: ${name}">+</button>
          </div>
          <button class="cart-line__remove" type="button" data-qty="${key}" data-dir="x" data-to="0">Entfernen<span class="visually-hidden">: ${name}</span></button>
        </div>
      </li>`;
  };

  // Upsell: at most two cards. A mousse in the cart asks for sponge and duck in its colour,
  // an accessory without its mousse asks for the mousse in the same colour. Nothing already in the cart.
  const pickUpsell = (items) => {
    const handles = new Set(items.map((i) => info(i).h).filter(Boolean));
    const ids = new Set(items.map((i) => String(i.variant_id)));
    const mousseColours = new Set(items.filter((i) => info(i).k === 'mousse').map((i) => info(i).c));
    const picked = [];
    items.forEach((item) => {
      const it = info(item);
      if (!it.c) return;
      cards.forEach((li) => {
        if (picked.length >= 2 || picked.includes(li) || li.dataset.available === 'false') return;
        if (handles.has(li.dataset.handle) || ids.has(li.dataset.upsellVariant) || li.dataset.colour !== it.c) return;
        const kind = li.dataset.kind;
        const fits = it.k === 'mousse' ? kind !== 'mousse' : (kind === 'mousse' && !mousseColours.has(it.c));
        if (fits) picked.push(li);
      });
    });
    return picked;
  };

  // Feelgood-Set: which colour the note talks about and which of the three parts are in the cart.
  // The item just added decides (recent: its variant ids, newest first), otherwise the most complete colour.
  const setGroup = (items, recent = []) => {
    const groups = {};
    items.forEach((i) => { const it = info(i); if (it.c && it.k) (groups[it.c] = groups[it.c] || new Set()).add(it.k); });
    const withMousse = Object.keys(groups).filter((c) => groups[c].has('mousse'));
    const fresh = recent.map((id) => info({ variant_id: id }).c).find((c) => withMousse.includes(c));
    const c = fresh || withMousse.sort((a, b) => groups[b].size - groups[a].size)[0];
    return c ? { c, g: groups[c] } : null;
  };
  // Purely descriptive; a set benefit only from the setting.
  const setMessage = (items, recent = []) => {
    const grp = setGroup(items, recent);
    if (!grp) return null;
    const { g } = grp;
    const name = colourName[grp.c] || '';
    const tail = name ? ` in ${name}` : '';
    if (g.has('sponge') && g.has('duck')) return { done: true, text: `Das ist dein Feelgood-Set${tail}.${setText ? ` ${setText}` : ''}` };
    if (g.has('sponge')) return { done: false, text: `Für dein Feelgood-Set${tail} fehlt noch die Badeente.` };
    if (g.has('duck')) return { done: false, text: `Für dein Feelgood-Set${tail} fehlt noch der Netzschwamm.` };
    return { done: false, text: `Mit Netzschwamm und Badeente${tail} wird daraus dein Feelgood-Set.` };
  };

  const render = (cart) => {
    if (cart.currency) currency = cart.currency;
    const has = cart.items.length > 0;
    document.querySelectorAll('[data-cart-count]').forEach((n) => { n.textContent = cart.item_count; });
    drawer.querySelectorAll('[data-cart-drawer-count]').forEach((n) => { n.textContent = cart.item_count ? `(${cart.item_count})` : ''; });
    drawer.querySelector('[data-cart-subtotal]').textContent = cart.item_count ? money(cart.total_price) : '';
    if (checkout) checkout.disabled = !has;
    if (foot) foot.hidden = !has;
    if (empty) empty.hidden = has;
    drawer.classList.toggle('is-empty', !has);
    lines.innerHTML = has ? `<ul class="cart-lines" role="list">${cart.items.map((i) => lineHtml(i, marked.includes(String(i.variant_id)))).join('')}</ul>` : '';

    // One suggestion: the Feelgood-Set sentence is its title, below it only the missing parts (at most two rows).
    if (upsell && upsellList) {
      const msg = has ? setMessage(cart.items, lastAdded) : null;
      const grp = msg ? setGroup(cart.items, lastAdded) : null;
      // The item just added decides first, then the rest of the cart.
      const ranked = [...cart.items].sort((a, b) => Number(lastAdded.includes(String(b.variant_id))) - Number(lastAdded.includes(String(a.variant_id))));
      const picked = has ? pickUpsell(ranked) : [];
      cards.forEach((li) => { li.hidden = true; });
      picked.forEach((li) => { li.hidden = false; upsellList.append(li); });
      const setFits = msg && grp && (msg.done ? picked.length === 0 : picked.length > 0 && picked[0].dataset.colour === grp.c);
      if (upsellTitle) upsellTitle.textContent = setFits ? msg.text : (upsellTitle.dataset.default || '');
      upsell.className = `drawer__upsell cart-upsell${setFits && msg.done ? ' cart-upsell--done' : ''}${grp ? ` cart-tint--${grp.c}` : ''}`;
      upsell.hidden = picked.length === 0 && !(setFits && msg.done);
    }

    const ship = drawer.querySelector('[data-cart-shipping]');
    if (ship) {
      if (threshold > 0 && has) {
        const rest = threshold - cart.total_price;
        const text = drawer.querySelector('[data-cart-shipping-text]');
        const bar = drawer.querySelector('[data-cart-shipping-bar]');
        const fill = drawer.querySelector('[data-cart-shipping-fill]');
        const msg = rest > 0 ? `Noch ${money(rest)} bis zum kostenlosen Versand` : 'Der Versand ist kostenlos';
        if (text.textContent !== msg) text.textContent = msg;
        const now = Math.min(cart.total_price, threshold);
        bar.setAttribute('aria-valuemax', String(Math.round(threshold)));
        bar.setAttribute('aria-valuenow', String(Math.round(now)));
        bar.setAttribute('aria-valuetext', msg);
        fill.style.width = `${Math.round((now / threshold) * 100)}%`;
        ship.classList.toggle('is-done', rest <= 0);
        ship.hidden = false;
      } else ship.hidden = true;
    }
    return cart;
  };

  const announce = (msg) => { if (status) { status.textContent = ''; setTimeout(() => { status.textContent = msg; }, 50); } };
  const open = (trigger) => {
    lastFocus = trigger || document.activeElement;
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.classList.add('is-open');
    background().forEach((el) => el.setAttribute('inert', ''));
    if (backdrop) backdrop.hidden = false;
    document.documentElement.classList.add('drawer-open');
    drawer.querySelector('[data-cart-close]').focus({ focusVisible: false });
  };
  const close = () => {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    background().forEach((el) => el.removeAttribute('inert'));
    if (backdrop) backdrop.hidden = true;
    document.documentElement.classList.remove('drawer-open');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  };
  const refresh = () => fetch('/cart.js', { headers: { Accept: 'application/json' } }).then((r) => r.json()).then(render);
  const showError = (form, msg) => {
    let p = form.querySelector('.form-error');
    if (!p) { p = document.createElement('p'); p.className = 'form-error'; p.setAttribute('role', 'alert'); form.append(p); }
    p.textContent = msg;
  };

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement) || !/\/cart\/add\/?$/.test(new URL(form.action, location.href).pathname)) return;
    e.preventDefault();
    const button = form.querySelector('[type="submit"]');
    // Remember the trigger before the button is disabled, so closing the drawer returns focus here.
    const trigger = form.contains(document.activeElement) ? document.activeElement : (button || form);
    if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
    const old = form.querySelector('.form-error');
    if (old) old.remove();
    const data = new FormData(form);
    const isSet = [...data.keys()].some((k) => k.startsWith('items['));
    fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams(data),
    })
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) { const err = new Error(body.description || body.message || 'Das hat gerade nicht geklappt.'); err.handled = true; throw err; }
        return body;
      })
      .then((body) => {
        // Tell listeners (pdp.js) that the cart changed.
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: { action: 'add', items: body.items || [body] } }));
        // On /cart the page itself is the cart: reload so the new line shows in place.
        // The restore script in main-cart.liquid then focuses the new line, as after a quantity change.
        if (cartPage) {
          const addedLine = (body.items || [body])[0] || {};
          try { window.sessionStorage.setItem('soapsister:cart-focus', JSON.stringify({ key: String(addedLine.key || ''), step: '', index: 9999 })); } catch (err) { /* focus stays with the browser */ }
          window.location.reload();
          return null;
        }
        const items = body.items || [body];
        const names = items.map((i) => keep(`${i.product_title || ''}${i.variant_title && i.variant_title !== 'Default Title' ? ` ${i.variant_title}` : ''}`)).filter((n) => n.trim()).join(', ');
        lastAdded = items.map((i) => String(i.variant_id || i.id));
        marked = lastAdded;
        return refresh().catch(() => null).then((cart) => {
          if (cart) announce(`${names || (isSet ? 'Set' : 'Artikel')} im Warenkorb. ${cart.item_count} Artikel, Zwischensumme ${money(cart.total_price)}.`);
          if (!drawer.classList.contains('is-open')) open(trigger);
        });
      })
      .catch((err) => { if (err.handled) showError(form, err.message); else form.submit(); })
      .finally(() => { if (button) { button.disabled = false; button.removeAttribute('aria-busy'); } });
  });

  drawer.addEventListener('click', (e) => {
    const q = e.target.closest('[data-qty]');
    if (!q || busy) return;
    busy = true;
    marked = [];
    const key = q.dataset.qty;
    const dir = q.dataset.dir;
    const row = q.closest('[data-line]');
    const index = row ? [...lines.querySelectorAll('[data-line]')].indexOf(row) : 0;
    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: key, quantity: Math.max(0, Number(q.dataset.to)) }),
    })
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.description || d.message); return d; })
      .then((cart) => { document.dispatchEvent(new CustomEvent('cart:updated', { detail: { action: 'change', cart } })); return render(cart); })
      .catch(() => refresh())
      .then((cart) => { if (cart) announce(`${cart.item_count} Artikel, Zwischensumme ${money(cart.total_price)}.`); })
      .finally(() => {
        busy = false;
        const rows = [...lines.querySelectorAll('[data-line]')];
        const again = lines.querySelector(`[data-qty="${CSS.escape(key)}"][data-dir="${dir}"]`)
          || (rows[Math.min(index, rows.length - 1)] && rows[Math.min(index, rows.length - 1)].querySelector('[data-qty]'))
          || (empty && !empty.hidden && empty.querySelector('a'))
          || drawer.querySelector('.drawer__title');
        again.focus();
      });
  });

  document.querySelectorAll('[data-cart-open]').forEach((a) => a.addEventListener('click', (e) => {
    if (cartPage) return;
    e.preventDefault();
    marked = [];
    refresh().then(() => open(a)).catch(() => { window.location.href = a.href; });
  }));
  document.querySelectorAll('[data-cart-close]').forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => {
    if (!drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...drawer.querySelectorAll('a[href]:not([tabindex="-1"]), button:not([disabled]), input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter((el) => !el.closest('[hidden]'));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
})();
