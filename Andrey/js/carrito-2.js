const prices = [160000, 70000];
    const qtys = [1, 1];
    function formatCOP(n) { return '$' + n.toLocaleString('es-CO'); }
    function updateQty(idx, delta) {
      qtys[idx] = Math.max(0, qtys[idx] + delta);
      document.getElementById('qty-' + idx).textContent = String(qtys[idx]);
      const sum = qtys[0] * prices[0] + qtys[1] * prices[1];
      document.getElementById('subtotal-val').textContent = formatCOP(sum);
      document.getElementById('total-val').textContent = formatCOP(sum);
      document.querySelector('#cart-count span').textContent = String(qtys[0] + qtys[1]);
    }