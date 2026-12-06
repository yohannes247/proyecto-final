let cartTotal = 0;
    function addToCart(name) {
      cartTotal += 1;
      const el = document.querySelector('#cart-count span');
      if (el) el.textContent = String(cartTotal);
    }