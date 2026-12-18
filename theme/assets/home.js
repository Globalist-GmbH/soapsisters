// home: owned by the home agent. Colour tabs for the Feelgood-Set, the set cart logic, the checkout link on the scent cards and the still sequence So fühlt es sich an (no video).
(() => {
  // Tabs: without JS every set colour is listed; with JS one colour shows at a time.
  document.querySelectorAll('[data-home-tabs]').forEach((root) => {
    const list = root.querySelector('[data-home-tablist]');
    const tabs = list ? [...list.querySelectorAll('[data-home-tab]')] : [];
    const panels = tabs.map((t) => document.getElementById(t.dataset.homeTab));
    if (tabs.length < 2 || panels.some((p) => !p)) return;
    list.setAttribute('role', 'tablist');
    const select = (i, focus) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', t.id);
      t.addEventListener('click', () => select(i, false));
      t.addEventListener('keydown', (e) => {
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        let n = null;
        if (e.key in keys) n = (i + keys[e.key] + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n === null) return;
        e.preventDefault();
        select(n, true);
      });
    });
    list.hidden = false;
    root.setAttribute('data-tabs-ready', '');
    select(0, false);
  });

  // Feelgood-Set: every part already in the cart (jar, sponge, duck) drops out of the form, so a second click
  // never adds a sponge or duck twice. All three there: the button says so and stays disabled.
  // Same rule as the PDP set (pdp.js). theme.js fires cart:updated after every add or change.
  const sets = [...document.querySelectorAll('form[data-home-set]')];
  if (sets.length && window.fetch) {
    const currency = (document.getElementById('cart-drawer') || {}).dataset?.currency || 'EUR';
    const money = (cents) => new Intl.NumberFormat('de-DE', { style: 'currency', currency }).format(cents / 100);
    const apply = (cart) => {
      const ids = new Set((cart.items || []).map((i) => String(i.variant_id || i.id)));
      sets.forEach((form) => {
        const parts = [...form.querySelectorAll('[data-home-set-part]')];
        const state = parts.map((input) => (ids.has(String(input.value)) ? '1' : '0')).join('');
        if (form.dataset.partsInCart === state) return;
        form.dataset.partsInCart = state;
        let n = 0;
        let sum = 0;
        const missing = [];
        let baseIn = false;
        parts.forEach((input) => {
          const qty = input.nextElementSibling && /\[quantity\]$/.test(input.nextElementSibling.name || input.nextElementSibling.dataset.qtyName || '') ? input.nextElementSibling : null;
          if (qty && !qty.dataset.qtyName) qty.dataset.qtyName = qty.name;
          if (ids.has(String(input.value))) {
            if (input.dataset.homeSetPart === 'base') baseIn = true;
            input.removeAttribute('name');
            if (qty) qty.removeAttribute('name');
            return;
          }
          input.name = `items[${n}][id]`;
          if (qty) qty.name = `items[${n}][quantity]`;
          sum += Number(input.dataset.price) || 0;
          missing.push(input.dataset.homeSetName || '');
          n += 1;
        });
        const panel = form.closest('[data-home-panel]') || form.parentElement;
        const total = panel.querySelector('[data-home-set-total]');
        if (total) total.textContent = money(sum);
        const unit = panel.querySelector('[data-home-set-unit]');
        if (unit) unit.hidden = baseIn;
        const label = form.querySelector('[data-home-set-label]');
        if (!label) return;
        const button = label.parentElement;
        const complete = n === 0;
        form.toggleAttribute('data-set-complete', complete);
        if (button) button.disabled = complete;
        if (complete) label.textContent = label.dataset.labelComplete;
        else if (n === parts.length) label.textContent = label.dataset.label;
        else label.textContent = `${missing.filter(Boolean).join(' und ')} dazu`;
      });
    };
    // theme.js re-enables the submit button after its add request; a complete set stays disabled and never posts.
    sets.forEach((form) => {
      if (form.addEventListener) form.addEventListener('submit', (e) => { if (form.hasAttribute('data-set-complete')) { e.preventDefault(); e.stopImmediatePropagation(); } });
      const button = form.querySelector('[data-home-set-label]')?.parentElement;
      if (button && window.MutationObserver) {
        new MutationObserver(() => { if (form.hasAttribute('data-set-complete') && !button.disabled) button.disabled = true; })
          .observe(button, { attributes: true, attributeFilter: ['disabled'] });
      }
    });
    const readCart = () => fetch('/cart.js', { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null)).then((cart) => { if (cart) apply(cart); }).catch(() => {});
    document.addEventListener('cart:updated', (e) => {
      const cart = e.detail && e.detail.cart;
      if (cart && cart.items) apply(cart); else readCart();
    });
    readCart();
  }

  // Direkt zur Kasse (round 6): the link under In den Warenkorb is the cart permalink /cart/<variant>:1 of the checked
  // size. Liquid writes the default variant, so it works without JS; a size change moves it to the chosen variant.
  document.querySelectorAll('[data-home-checkout]').forEach((link) => {
    const form = link.closest && link.closest('form');
    if (!form) return;
    const sync = () => {
      const input = form.querySelector('input[name="id"]:checked') || form.querySelector('input[name="id"]');
      if (input && input.value) link.href = `${link.dataset.checkoutBase || '/cart'}/${input.value}:1`;
    };
    form.addEventListener('change', sync);
    sync();
    // Like the PDP: with something already in the cart the size is added and the shopper goes to the full checkout,
    // so the permalink never drops the rest of the cart. Empty cart, no JS or a failed lookup keep the plain link.
    link.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = (link.getAttribute('href').match(/\/cart\/(\d+):/) || [])[1];
      if (!id) return;
      e.preventDefault();
      fetch('/cart.js', { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : Promise.reject(r)))
        .then((cart) => {
          if (!cart || !cart.item_count) return window.location.assign(link.href);
          if ((cart.items || []).some((i) => String(i.variant_id || i.id) === id)) return window.location.assign('/checkout');
          return fetch('/cart/add.js', { method: 'POST', headers: { Accept: 'application/json' }, body: new URLSearchParams({ id, quantity: '1' }) })
            .then((r) => window.location.assign(r.ok ? '/checkout' : '/cart'));
        })
        .catch(() => window.location.assign(link.href));
    });
  });

  // So fühlt es sich an (round 6, no video): three stills, one shows at a time. The CSS does the crossfade and the slow
  // drift, this only moves data-active on the image and its verb. Runs only while visible; with prefers-reduced-motion
  // nothing moves and the first still stays with all three verbs. One pause control, aria-pressed carries the state.
  const films = [...document.querySelectorAll('[data-home-film]')];
  const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!films.length || still || !('IntersectionObserver' in window)) return;
  const every = 4200;
  films.forEach((root) => {
    const stills = [...root.querySelectorAll('[data-film-still]')];
    const steps = [...root.querySelectorAll('[data-film-step]')];
    if (stills.length < 2) return;
    let i = 0;
    let timer = null;
    let userPaused = false;
    const mark = (n) => {
      stills.forEach((s, j) => s.toggleAttribute('data-active', j === n));
      steps.forEach((s, j) => s.toggleAttribute('data-active', j === n));
    };
    const stop = () => { if (timer) { window.clearInterval(timer); timer = null; } };
    const start = () => {
      if (timer || userPaused) return;
      timer = window.setInterval(() => { i = (i + 1) % stills.length; mark(i); }, every);
    };
    mark(0);
    const btn = root.querySelector('[data-home-pause]');
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        userPaused = !userPaused;
        btn.setAttribute('aria-pressed', String(userPaused));
        root.toggleAttribute('data-paused', userPaused);
        if (userPaused) stop(); else start();
      });
    }
    new window.IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) start(); else stop(); });
    }, { threshold: 0.25 }).observe(root);
  });
})();
