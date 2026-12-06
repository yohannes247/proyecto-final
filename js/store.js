(() => {
  const CART_KEY = 'trebolCart';
  const USER_KEY = 'trebolUser';

  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (_) { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderBadge();
  }

  function formatCOP(value) {
    return '$' + Number(value).toLocaleString('es-CO');
  }

  function parsePrice(text) {
    const match = String(text || '').replace(/\s/g, '').match(/\$(\d[\d.]*)/);
    return match ? Number(match[1].replace(/\./g, '')) : 0;
  }

  function updateBadge() {
    const count = getCart().reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('#cart-count').forEach(el => {
      el.innerHTML = `<span data-design-text-token="label-sm">${count}</span>`;
    });
  }

  function renderBadge() { updateBadge(); }

  function productFromButton(button, name) {
    const card = button.closest('article') || document;
    const title = name || card.querySelector('h2, h3')?.textContent.trim() || 'Producto Trébol';
    const priceText = card.querySelector('p')?.textContent || '$0';
    const image = card.querySelector('img')?.getAttribute('src') || '';
    return { name: title, price: parsePrice(priceText), image };
  }

  window.addToCart = function (name) {
    const button = document.activeElement?.matches('button') ? document.activeElement : null;
    const product = productFromButton(button, name);
    const cart = getCart();
    const found = cart.find(item => item.name === product.name);
    if (found) found.qty += 1;
    else cart.push({ ...product, qty: 1 });
    saveCart(cart);
    showToast(`${product.name} agregado al carrito`);
  };

  window.updateQty = function (index, delta) {
    const cart = getCart();
    if (!cart[index]) return;
    cart[index].qty = Math.max(1, cart[index].qty + delta);
    saveCart(cart);
    renderCartPage();
  };

  window.removeCartItem = function (index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCartPage();
  };

  function showToast(message) {
    let toast = document.getElementById('store-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'store-toast';
      toast.className = 'store-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  function renderCartPage() {
    const list = document.getElementById('cart-list');
    if (!list) return;

    const cart = getCart();
    list.innerHTML = cart.length ? cart.map((item, index) => `
      <article class="flex items-center gap-gutter-lg bg-light-surface-container border border-light-outline rounded-md p-gutter-md">
        ${item.image ? `<img src="${item.image}" alt="${item.name}" class="w-24 h-28 object-cover rounded bg-light-surface shrink-0">` : ''}
        <div class="flex-1 flex flex-col gap-gutter-xs">
          <h2 class="font-title text-title-md text-light-on-surface">${item.name}</h2>
          <p class="font-label text-label-lg text-light-primary tabular-nums">${formatCOP(item.price)}</p>
        </div>
        <div class="flex items-center gap-gutter-sm">
          <button type="button" onclick="updateQty(${index}, -1)" aria-label="Disminuir cantidad" class="w-8 h-8 rounded border border-light-outline bg-light-surface text-light-on-surface font-label text-label-lg">-</button>
          <span class="w-6 text-center font-label text-label-lg tabular-nums">${item.qty}</span>
          <button type="button" onclick="updateQty(${index}, 1)" aria-label="Aumentar cantidad" class="w-8 h-8 rounded border border-light-outline bg-light-surface text-light-on-surface font-label text-label-lg">+</button>
          <button type="button" onclick="removeCartItem(${index})" aria-label="Eliminar ${item.name}" class="ml-2 px-3 h-8 rounded border border-red-200 text-red-700 font-label text-label-sm">Eliminar</button>
        </div>
      </article>`).join('') : `
      <div class="border border-light-outline rounded-md p-gutter-xl text-center bg-light-surface-container">
        <p class="font-title text-title-md text-light-on-surface">Tu carrito está vacío</p>
        <a href="tienda-trebol.html" class="inline-block mt-gutter-md underline text-light-primary">Explorar productos</a>
      </div>`;

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const subtotalEl = document.getElementById('subtotal-val');
    const totalEl = document.getElementById('total-val');
    if (subtotalEl) subtotalEl.textContent = formatCOP(subtotal);
    if (totalEl) totalEl.textContent = formatCOP(subtotal);
  }

  function ensureAccountModal() {
    if (document.getElementById('account-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'account-modal';
    modal.className = 'account-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Iniciar sesión');
    modal.innerHTML = `
      <div class="account-modal-backdrop" data-close-account></div>
      <div class="account-modal-card">
        <button type="button" class="account-modal-close" data-close-account aria-label="Cerrar">×</button>
        <h2>Iniciar sesión</h2>
        <p>Accede para finalizar tus compras y gestionar tu cuenta.</p>
        <form id="account-form">
          <label for="account-email">Correo electrónico</label>
          <input id="account-email" type="email" required placeholder="correo@ejemplo.com">
          <label for="account-password">Contraseña</label>
          <input id="account-password" type="password" required minlength="4" placeholder="Mínimo 4 caracteres">
          <button type="submit">Ingresar</button>
        </form>
        <a class="account-modal-link" href="iniciodesesion.html">Abrir inicio de sesión completo</a>
      </div>`;
    document.body.appendChild(modal);

    modal.querySelectorAll('[data-close-account]').forEach(el => el.addEventListener('click', closeAccountModal));
    modal.addEventListener('click', event => {
      if (event.target === modal) closeAccountModal();
    });
    modal.querySelector('#account-form').addEventListener('submit', event => {
      event.preventEvent?.();
      event.preventDefault();
      const email = modal.querySelector('#account-email').value.trim();
      const password = modal.querySelector('#account-password').value;
      if (!email || password.length < 4) return;
      sessionStorage.setItem(USER_KEY, JSON.stringify({ email }));
      closeAccountModal();
      showToast(`Sesión iniciada como ${email}`);
    });
  }

  function openAccountModal() {
    ensureAccountModal();
    document.getElementById('account-modal').classList.add('is-open');
  }

  function closeAccountModal() {
    document.getElementById('account-modal')?.classList.remove('is-open');
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderBadge();
    renderCartPage();

    document.querySelectorAll('[aria-label="Mi cuenta"]').forEach(button => {
      button.addEventListener('click', openAccountModal);
    });

    const purchaseButton = document.querySelector('button [data-design-text-token="label-lg"]')?.closest('button');
    document.querySelectorAll('button').forEach(button => {
      if (button.textContent.includes('Realizar Compra')) {
        button.addEventListener('click', () => {
          const cart = getCart();
          if (!cart.length) {
            showToast('Agrega productos antes de comprar');
            return;
          }
          localStorage.removeItem(CART_KEY);
          renderCartPage();
          showToast('Compra realizada correctamente');
        });
      }
    });

    document.querySelectorAll('[onclick*="updateQty"]').forEach(button => {
      button.removeAttribute('onclick');
    });
  });
})();
