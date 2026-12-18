// pdp: owned by the pdp agent. Gallery, size picker, checkout links, set block (own section pdp-set), sticky bar, still sequence (pdp-film).
// theme.js posts every /cart/add form to /cart/add.js and opens the drawer; this file only keeps the forms right.
(() => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => (still.matches ? 'auto' : 'smooth');
  const money = (cents, currency) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: currency || 'EUR' }).format(cents / 100);
  const currency = (document.getElementById('cart-drawer') || {}).dataset?.currency || 'EUR';

  // Cart watch: the set block needs to know whether the current product is already in the cart.
  // theme.js fires cart:updated after every add and change; a change carries the full cart, an add only its items, so then /cart.js is asked.
  const cartListeners = [];
  const onCart = (fn) => cartListeners.push(fn);
  const emit = (cart) => cartListeners.forEach((fn) => fn(cart));
  const readCart = () => fetch('/cart.js', { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : null)).then((cart) => { if (cart) emit(cart); }).catch(() => {});
  document.addEventListener('cart:updated', (e) => {
    const cart = e.detail && e.detail.cart;
    if (cart && Array.isArray(cart.items)) emit(cart); else readCart();
  });

  document.querySelectorAll('[data-pdp]').forEach((root) => {
    const sid = root.dataset.pdpId;
    const form = document.getElementById(`ProductForm-${sid}`);
    const price = document.getElementById(`ProductPrice-${sid}`);
    const sticky = document.getElementById(`ProductSticky-${sid}`);
    if (!form) return;

    // Gallery: swipe or scroll, thumbnails and arrows follow, counter on phones.
    const gallery = root.querySelector('[data-pdp-gallery]');
    const track = gallery && gallery.querySelector('[data-gallery-track]');
    const slides = track ? [...track.querySelectorAll('[data-slide]')] : [];
    const thumbs = gallery ? [...gallery.querySelectorAll('[data-gallery-to]')] : [];
    const counter = gallery && gallery.querySelector('[data-gallery-index]');
    const prev = gallery && gallery.querySelector('[data-gallery-prev]');
    const next = gallery && gallery.querySelector('[data-gallery-next]');
    let index = 0;
    const show = (i) => {
      index = i;
      thumbs.forEach((t, n) => (n === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
      if (counter) counter.textContent = String(i + 1);
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
    };
    const goTo = (i) => {
      const slide = slides[Math.max(0, Math.min(slides.length - 1, i))];
      if (!slide) return;
      track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: behavior() });
    };
    if (track && slides.length > 1) {
      show(0);
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.6) show(slides.indexOf(e.target)); });
        }, { root: track, threshold: [0.6] });
        slides.forEach((s) => io.observe(s));
      }
      thumbs.forEach((t) => t.addEventListener('click', () => goTo(Number(t.dataset.galleryTo))));
      if (prev) prev.addEventListener('click', () => goTo(index - 1));
      if (next) next.addEventListener('click', () => goTo(index + 1));
      track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
      });
    }

    // Set block: base row follows the chosen size, ticked rows get gapless items[n] names, total is live.
    // If the current product already sits in the cart, the set adds only the extras ("Schwamm und Ente dazu").
    // The set sits in its own section after the film, so it is looked up on the page, not inside the product section.
    const bundle = document.querySelector('[data-pdp-bundle]');
    const base = bundle && bundle.querySelector('[data-bundle-base]');
    const baseQty = bundle && bundle.querySelector('[data-bundle-base-qty]');
    const baseNote = bundle && bundle.querySelector('[data-bundle-base-note]');
    const bundleTotal = bundle && bundle.querySelector('[data-bundle-total]');
    const bundleAdd = bundle && bundle.querySelector('[data-bundle-add]');
    const baseIds = bundle ? (bundle.dataset.baseVariants || '').split(',').filter(Boolean) : [];
    let baseInCart = false;
    const syncBundle = () => {
      if (!bundle) return;
      const useBase = Boolean(base) && !base.disabled && !baseInCart;
      if (base) {
        if (useBase) { base.name = 'items[0][id]'; if (baseQty) baseQty.name = 'items[0][quantity]'; } else { base.removeAttribute('name'); if (baseQty) baseQty.removeAttribute('name'); }
      }
      let n = useBase ? 1 : 0;
      let sum = useBase ? Number(base.dataset.price) : 0;
      bundle.querySelectorAll('[data-bundle-item]').forEach((box) => {
        const qty = box.parentElement.querySelector('[data-bundle-qty]');
        if (box.checked) {
          box.name = `items[${n}][id]`;
          if (qty) { qty.name = `items[${n}][quantity]`; qty.disabled = false; }
          sum += Number(box.dataset.price);
          n += 1;
        } else {
          box.removeAttribute('name');
          if (qty) { qty.removeAttribute('name'); qty.disabled = true; }
        }
      });
      if (bundleTotal) bundleTotal.textContent = money(sum, currency);
      if (baseNote) baseNote.textContent = baseInCart ? 'Ist schon im Warenkorb' : 'Ist immer dabei';
      if (bundleAdd) {
        bundleAdd.textContent = baseInCart ? bundle.dataset.labelWithout : bundle.dataset.label;
        bundleAdd.disabled = n === 0 || (!baseInCart && Boolean(base) && base.disabled);
      }
    };
    if (bundle) {
      bundle.addEventListener('change', syncBundle);
      onCart((cart) => {
        const was = baseInCart;
        baseInCart = (cart.items || []).some((i) => baseIds.includes(String(i.variant_id || i.id)));
        if (was !== baseInCart) syncBundle();
      });
    }

    // Size picker: price, unit price, buttons, sticky bar, set block, picture and URL follow the choice.
    const amount = price && price.querySelector('[data-amount]');
    const unit = price && price.querySelector('[data-unit]');
    const compare = price && price.querySelector('[data-compare]');
    const add = form.querySelector('[data-add]');
    const stickyAdd = sticky && sticky.querySelector('[data-sticky-add]');
    const stickyUnit = sticky && sticky.querySelector('[data-sticky-unit]');
    // "Direkt zur Kasse" (buy box and sticky bar): the Shopify cart permalink of the chosen size, hidden for a sold-out size
    const checkouts = [...root.querySelectorAll('[data-checkout]')];
    form.addEventListener('change', (e) => {
      const input = e.target;
      if (input.name !== 'id' || input.type !== 'radio') return;
      const d = input.dataset;
      const ok = d.available === 'true';
      if (amount) amount.textContent = d.price;
      if (unit) unit.textContent = d.unit;
      if (compare) {
        compare.hidden = !d.compare;
        compare.innerHTML = '';
        if (d.compare) {
          const label = document.createElement('span');
          label.className = 'visually-hidden';
          label.textContent = 'Vorher ';
          compare.append(label, d.compare);
        }
      }
      if (add) { add.disabled = !ok; add.textContent = ok ? 'In den Warenkorb' : 'Ausverkauft'; }
      if (stickyAdd) {
        stickyAdd.disabled = !ok;
        stickyAdd.innerHTML = '';
        if (ok) {
          const label = document.createElement('span');
          label.dataset.stickyLabel = '';
          // the size keeps its lower-case unit inside the upper-case button ("250 g", never "250 G")
          const unit = document.createElement('span');
          unit.className = 't-unit';
          unit.textContent = d.title;
          label.append(unit, ' in den Warenkorb');
          const p = document.createElement('span');
          p.dataset.stickyPrice = '';
          p.textContent = d.price;
          // one wrapper, so the flex gap of .button does not split "250 g in den Warenkorb, 15,90 €" into three pieces
          const wrap = document.createElement('span');
          wrap.className = 'pdp-sticky__text';
          wrap.dataset.stickyText = '';
          wrap.append(label, ',\u00a0', p);
          stickyAdd.append(wrap);
        } else stickyAdd.textContent = 'Ausverkauft';
      }
      if (stickyUnit) stickyUnit.textContent = d.unit;
      checkouts.forEach((checkout) => { checkout.href = `/cart/${input.value}:1`; checkout.hidden = !ok; });
      if (base) {
        base.value = input.value;
        base.dataset.price = d.cents;
        base.disabled = !ok;
        const t = bundle.querySelector('[data-bundle-base-title]');
        const bp = bundle.querySelector('[data-bundle-base-price]');
        const bu = bundle.querySelector('[data-bundle-base-unit]');
        if (t) t.textContent = d.title;
        if (bp) bp.textContent = d.price;
        if (bu) bu.textContent = d.unit;
        syncBundle();
      }
      const media = d.media && track && track.querySelector(`[data-media-id="${CSS.escape(d.media)}"]`);
      if (media) goTo(slides.indexOf(media));
      const url = new URL(window.location.href);
      url.searchParams.set('variant', input.value);
      window.history.replaceState({}, '', url.toString());
    });

    // Direkt zur Kasse: the permalink /cart/<id>:1 opens a checkout with only that size and leaves the rest of the cart behind.
    // So with JS the click first asks /cart.js: an empty cart keeps the permalink; with something in the cart the size is added
    // via /cart/add.js (unless it is already there, then nothing is doubled) and the shopper goes to the full checkout.
    // Without JS, or if the lookup fails, the plain link stays the way.
    checkouts.forEach((link) => link.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = (link.getAttribute('href').match(/\/cart\/(\d+):/) || [])[1];
      if (!id) return;
      e.preventDefault();
      if (link.getAttribute('aria-busy') === 'true') return;
      link.setAttribute('aria-busy', 'true');
      const json = { headers: { Accept: 'application/json' } };
      fetch('/cart.js', json).then((r) => (r.ok ? r.json() : Promise.reject(r)))
        .then((cart) => {
          if (!cart || !cart.item_count) return window.location.assign(link.href);
          const inCart = (cart.items || []).some((i) => String(i.variant_id || i.id) === id);
          const go = () => window.location.assign('/checkout');
          if (inCart) return go();
          // form-encoded like the add form, so Shopify and the preview read it the same way
          return fetch('/cart/add.js', { method: 'POST', headers: { Accept: 'application/json' }, body: new URLSearchParams({ id, quantity: '1' }) })
            .then((r) => (r.ok ? go() : window.location.assign('/cart')));
        })
        .catch(() => window.location.assign(link.href))
        .finally(() => setTimeout(() => link.removeAttribute('aria-busy'), 3000));
    }));

    // Sticky bar: shows once the main button has scrolled above the screen, hides again while the footer is in view.
    if (sticky && add) {
      let footer = false;
      let ticking = false;
      const update = () => {
        ticking = false;
        const past = add.getBoundingClientRect().bottom < 0;
        sticky.classList.toggle('is-visible', past && !footer);
      };
      const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
      const foot = document.getElementById('shopify-section-footer');
      if (foot && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { footer = e.isIntersecting; queue(); }).observe(foot);
      update();
    }
  });

  if (document.querySelector('[data-pdp-bundle]')) readCart();

  // "So fühlt es sich an" (pdp-film): a still sequence, no film (client decision 03.11.2026). Each step is one verb; a picture
  // covers one or more steps (data-film-step), so blue and white can stay on the hand photo for "Abspülen".
  // Crossfade and slow drift live in pdp.css; this only moves the step, and only while the sequence is on screen, the tab is
  // visible and motion is allowed. One pause button (WCAG 2.2.2), its name stays "Bildfolge anhalten", aria-pressed carries the state.
  // With reduced motion the first picture stays and all verbs read equal.
  document.querySelectorAll('[data-film-root]').forEach((frame) => {
    const pics = [...frame.querySelectorAll('[data-film-frame]')];
    const cues = [...frame.querySelectorAll('[data-cue]')];
    const button = frame.querySelector('[data-film-pause]');
    const steps = cues.length;
    if (!pics.length || steps < 2) return;
    const hold = Number(frame.dataset.filmHold) || 4000;
    frame.style.setProperty('--film-hold', `${hold}ms`);
    let step = 0;
    let timer = 0;
    let userPaused = false;
    let inView = false;
    const picFor = (s) => pics.find((p) => (p.dataset.filmStep || '').split(' ').includes(String(s))) || pics[0];
    const show = (s, mark) => {
      step = s;
      const pic = picFor(s);
      pics.forEach((p) => {
        if (p === pic) { p.classList.remove('is-leaving'); p.classList.add('is-current'); return; }
        if (p.classList.contains('is-current')) {
          // keeps its drift while it fades out, then lets go
          p.classList.replace('is-current', 'is-leaving');
          setTimeout(() => p.classList.remove('is-leaving'), 1600);
        }
      });
      cues.forEach((c, n) => {
        const on = mark && n === s;
        c.classList.toggle('is-current', on);
        if (on) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current');
      });
    };
    const allowed = () => !still.matches;
    const running = () => allowed() && !userPaused && inView && !document.hidden;
    const sync = () => {
      clearTimeout(timer);
      frame.classList.toggle('is-running', allowed());
      frame.classList.toggle('is-paused', allowed() && !running());
      if (button) button.hidden = !allowed();
      if (!allowed()) { show(0, false); return; }
      if (!cues.some((c) => c.classList.contains('is-current'))) show(step, true);
      if (running()) timer = setTimeout(() => { show((step + 1) % steps, true); sync(); }, hold);
    };
    if (button) button.addEventListener('click', () => {
      userPaused = !userPaused;
      button.setAttribute('aria-pressed', String(userPaused));
      sync();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.4 }).observe(frame);
    } else inView = true;
    document.addEventListener('visibilitychange', sync);
    still.addEventListener('change', sync);
    sync();
  });
})();
