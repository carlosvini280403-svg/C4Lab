(function () {
  const data = window.CATALOG_DATA || CATALOG_DATA;
  const products = data.products || [];
  const waPhone = data.whatsappDigits || '5541997170473';
  const igHandle = (data.instagram || '@_c4lab').replace('@', '');

  let state = {
    category: 'Todos',
    material: 'ALL',
    search: '',
    cart: JSON.parse(localStorage.getItem('c4lab_cart') || '[]'),
    activeProduct: null
  };

  function buildWaUrl(message) {
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function saveCart() {
    localStorage.setItem('c4lab_cart', JSON.stringify(state.cart));
    updateCartUI();
  }

  function addToCart(product, note = '') {
    const cleanNote = note.trim();
    const existing = state.cart.find(
      (item) => item.id === product.id && (item.note || '') === cleanNote
    );
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: product.id,
        title: product.title,
        material: product.material,
        image: product.image,
        note: cleanNote,
        qty: 1
      });
    }
    saveCart();
    showToast(`"${product.title}" adicionado ao orçamento!`);
  }

  function updateCartUI() {
    const totalQty = state.cart.reduce((acc, item) => acc + item.qty, 0);
    document.getElementById('cart-count').textContent = totalQty;

    const container = document.getElementById('cart-items');
    if (state.cart.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; margin-top: 40px;">Sua lista de orçamento está vazia.<br>Clique em "+ Lista" nos produtos para montar seu pedido.</p>`;
      return;
    }

    container.innerHTML = state.cart
      .map(
        (item, idx) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}" />
        <div class="cart-item-info">
          <div class="cart-item-title">${item.title}</div>
          <div style="font-size:0.75rem;color:var(--text-muted);">${item.material}</div>
          ${item.note ? `<div class="cart-item-note">Obs: ${item.note}</div>` : ''}
          <div class="cart-item-qty">
            <button class="qty-btn" type="button" data-action="dec" data-idx="${idx}">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" type="button" data-action="inc" data-idx="${idx}">+</button>
          </div>
        </div>
        <button class="btn-text" type="button" data-action="del" data-idx="${idx}" aria-label="Remover">✕</button>
      </div>
    `
      )
      .join('');
  }

  function initMeta() {
    document.getElementById('brand-name').textContent = data.brand;
    document.getElementById('brand-slogan').textContent = data.slogan;
    document.getElementById('hero-badge').textContent = data.badge;
    document.getElementById('hero-slogan').textContent = data.slogan;
    document.getElementById('footer-headline').innerHTML = data.footerHeadline;
    document.getElementById('footer-sub').textContent = data.footerSub;
    document.getElementById('footer-phone').textContent = data.phone;
    document.getElementById('footer-ig-handle').textContent = data.instagram;
    document.getElementById('footer-ig-text').textContent = data.instagram;

    const generalWa = buildWaUrl('Olá! Vim pelo catálogo online da C4 Lab e gostaria de fazer um orçamento.');
    document.getElementById('hero-wa-btn').href = generalWa;
    document.getElementById('footer-wa-link').href = generalWa;
    document.getElementById('floating-wa').href = generalWa;
    document.getElementById('footer-ig-link').href = `https://instagram.com/${igHandle}`;
  }

  function initFilters() {
    const categories = ['Todos', ...new Set(products.map((p) => p.category))];
    const catContainer = document.getElementById('category-filters');
    catContainer.innerHTML = categories
      .map(
        (cat) => `
      <button type="button" class="pill-btn ${cat === state.category ? 'active' : ''}" data-cat="${cat}">
        ${cat}
      </button>
    `
      )
      .join('');

    catContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill-btn');
      if (!btn) return;
      state.category = btn.dataset.cat;
      document.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts();
    });

    const materials = [...new Set(products.map((p) => p.material))];
    const matSelect = document.getElementById('material-filter');
    materials.forEach((mat) => {
      const opt = document.createElement('option');
      opt.value = mat;
      opt.textContent = mat;
      matSelect.appendChild(opt);
    });

    matSelect.addEventListener('change', (e) => {
      state.material = e.target.value;
      renderProducts();
    });

    document.getElementById('search-input').addEventListener('input', (e) => {
      state.search = e.target.value.toLowerCase().trim();
      renderProducts();
    });

    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      state.category = 'Todos';
      state.material = 'ALL';
      state.search = '';
      document.getElementById('search-input').value = '';
      matSelect.value = 'ALL';
      document.querySelectorAll('.pill-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.cat === 'Todos');
      });
      renderProducts();
    });
  }

  function renderProducts() {
    const filtered = products.filter((p) => {
      const matchCat = state.category === 'Todos' || p.category === state.category;
      const matchMat = state.material === 'ALL' || p.material === state.material;
      const matchSearch =
        !state.search ||
        p.title.toLowerCase().includes(state.search) ||
        p.desc.toLowerCase().includes(state.search) ||
        p.material.toLowerCase().includes(state.search) ||
        p.category.toLowerCase().includes(state.search);
      return matchCat && matchMat && matchSearch;
    });

    const grid = document.getElementById('products-grid');
    const empty = document.getElementById('empty-state');
    const info = document.getElementById('results-info');

    info.textContent = `Exibindo ${filtered.length} de ${products.length} produtos`;

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = filtered
      .map((p) => {
        const waDirect = buildWaUrl(
          `Olá, C4 Lab! Tenho interesse no produto *${p.title}* (${p.material}). Poderia me passar mais informações e valores?`
        );
        return `
        <article class="product-card">
          <div class="card-img-wrap" data-open-id="${p.id}">
            <img src="${p.image}" alt="${p.title}" loading="lazy" />
            <span class="card-material-badge">${p.material}</span>
            <span class="card-zoom-hint">Ver detalhes</span>
          </div>
          <div class="card-body">
            <span class="card-category">${p.category}</span>
            <h3 class="card-title" data-open-id="${p.id}">${p.title}</h3>
            <p class="card-desc">${p.desc}</p>
            <div class="card-actions">
              <a href="${waDirect}" target="_blank" rel="noopener noreferrer" class="card-btn-wa">
                Pedir no WhatsApp
              </a>
              <button type="button" class="card-btn-add" data-add-id="${p.id}" title="Adicionar à lista de orçamento">
                + Lista
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join('');
  }

  function openModal(product) {
    state.activeProduct = product;
    document.getElementById('modal-img').src = product.image;
    document.getElementById('modal-img').alt = product.title;
    document.getElementById('modal-material').textContent = product.material;
    document.getElementById('modal-category').textContent = product.category;
    document.getElementById('modal-title').textContent = product.title;
    document.getElementById('modal-desc').textContent = product.desc;
    document.getElementById('modal-custom-note').value = '';
    updateModalWaLink();
    document.getElementById('product-modal').classList.remove('hidden');
  }

  function updateModalWaLink() {
    if (!state.activeProduct) return;
    const note = document.getElementById('modal-custom-note').value.trim();
    const msg =
      `Olá, C4 Lab! Gostaria de encomendar o item *${state.activeProduct.title}* (${state.activeProduct.material}).` +
      (note ? `\nObservação: ${note}` : '');
    document.getElementById('modal-wa-direct-btn').href = buildWaUrl(msg);
  }

  function initEvents() {
    document.getElementById('products-grid').addEventListener('click', (e) => {
      const openEl = e.target.closest('[data-open-id]');
      if (openEl) {
        const prod = products.find((p) => p.id === openEl.dataset.openId);
        if (prod) openModal(prod);
        return;
      }
      const addEl = e.target.closest('[data-add-id]');
      if (addEl) {
        const prod = products.find((p) => p.id === addEl.dataset.addId);
        if (prod) addToCart(prod);
      }
    });

    document.getElementById('modal-custom-note').addEventListener('input', updateModalWaLink);

    document.getElementById('modal-add-cart-btn').addEventListener('click', () => {
      if (!state.activeProduct) return;
      const note = document.getElementById('modal-custom-note').value;
      addToCart(state.activeProduct, note);
      document.getElementById('product-modal').classList.add('hidden');
    });

    document.getElementById('modal-close-btn').addEventListener('click', () => {
      document.getElementById('product-modal').classList.add('hidden');
    });

    document.getElementById('product-modal').addEventListener('click', (e) => {
      if (e.target.id === 'product-modal') {
        document.getElementById('product-modal').classList.add('hidden');
      }
    });

    // Cart Drawer
    document.getElementById('cart-open-btn').addEventListener('click', () => {
      document.getElementById('cart-drawer').classList.remove('hidden');
    });

    document.getElementById('cart-close-btn').addEventListener('click', () => {
      document.getElementById('cart-drawer').classList.add('hidden');
    });

    document.getElementById('cart-drawer').addEventListener('click', (e) => {
      if (e.target.id === 'cart-drawer') {
        document.getElementById('cart-drawer').classList.add('hidden');
      }
    });

    document.getElementById('cart-items').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const idx = Number(btn.dataset.idx);
      const action = btn.dataset.action;
      if (action === 'inc') state.cart[idx].qty += 1;
      if (action === 'dec') {
        state.cart[idx].qty -= 1;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
      }
      if (action === 'del') state.cart.splice(idx, 1);
      saveCart();
    });

    document.getElementById('cart-clear-btn').addEventListener('click', () => {
      state.cart = [];
      saveCart();
    });

    document.getElementById('cart-send-wa-btn').addEventListener('click', () => {
      if (state.cart.length === 0) {
        showToast('Adicione pelo menos um produto à lista.');
        return;
      }
      const lines = state.cart.map(
        (item, i) =>
          `${i + 1}. *${item.title}* (${item.material}) — Qtd: ${item.qty}` +
          (item.note ? ` | Obs: ${item.note}` : '')
      );
      const fullMsg = `Olá, C4 Lab! Gostaria de solicitar um orçamento para os seguintes itens do catálogo:\n\n${lines.join('\n')}`;
      window.open(buildWaUrl(fullMsg), '_blank', 'noopener,noreferrer');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('product-modal').classList.add('hidden');
        document.getElementById('cart-drawer').classList.add('hidden');
      }
    });
  }

  initMeta();
  initFilters();
  renderProducts();
  updateCartUI();
  initEvents();
})();
