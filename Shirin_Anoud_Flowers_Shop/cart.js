/* Shared cart logic for the whole shop. The cart is kept in localStorage under "cart". */
(function () {
  var KEY = 'cart';

  function normalize(i) {
    var price = typeof i.price === 'number' ? i.price : parseFloat(String(i.price || '').replace(/[^\d.]/g, ''));
    return {
      name: String(i.name || i.title || '').trim(),
      price: isNaN(price) ? 0 : price,
      image: i.image || '',
      qty: Math.max(1, parseInt(i.qty, 10) || 1)
    };
  }

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      if (!Array.isArray(raw)) return [];
      var merged = [];
      raw.map(normalize).filter(function (i) { return i.name; }).forEach(function (i) {
        var found = merged.find(function (m) { return m.name === i.name; });
        if (found) found.qty += i.qty; else merged.push(i);
      });
      return merged;
    } catch (e) { return []; }
  }

  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* storage unavailable */ }
    updateBadge();
  }

  function updateBadge() {
    var count = load().reduce(function (n, i) { return n + i.qty; }, 0);
    document.querySelectorAll('.cart-count').forEach(function (el) {
      el.textContent = count ? count : '';
      el.style.display = count ? 'inline-block' : 'none';
    });
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'cart-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; }, 1400);
    setTimeout(function () { t.remove(); }, 1900);
  }

  var Cart = {
    items: load,
    count: function () { return load().reduce(function (n, i) { return n + i.qty; }, 0); },
    add: function (item) {
      var items = load();
      var n = normalize(item);
      if (!n.name) return;
      var found = items.find(function (i) { return i.name === n.name; });
      if (found) found.qty += 1; else items.push(n);
      save(items);
    },
    setQty: function (name, qty) {
      var items = load();
      var found = items.find(function (i) { return i.name === name; });
      if (found) found.qty = Math.max(1, qty);
      save(items);
    },
    remove: function (name) {
      save(load().filter(function (i) { return i.name !== name; }));
    },
    clear: function () { save([]); },
    toast: toast
  };
  window.Cart = Cart;

  var css = document.createElement('style');
  css.textContent =
    '.cart-count{display:none;background:#e58e09;color:#fff;border-radius:12px;padding:1px 8px;margin-left:6px;font-size:13px}' +
    '.cart-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#2F5233;color:#fff;' +
    'padding:10px 22px;border-radius:30px;z-index:2000;transition:opacity .4s;box-shadow:0 4px 12px rgba(0,0,0,.3)}';
  document.head.appendChild(css);

  document.addEventListener('DOMContentLoaded', function () {
    updateBadge();

    // "Add to Cart" buttons on product cards (Shop pages, Bouquet) and flip cards (Seeds, Fertilizer)
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.product-card button, .card-back button');
      if (!btn) return;
      var card = btn.closest('.product-card, .card');
      var title = card && card.querySelector('h2');
      if (!card || !title) return;
      var priceEl = card.querySelector('.price');
      var img = card.querySelector('img');
      var name = title.textContent.trim();
      Cart.add({
        name: name,
        price: card.dataset.price || (priceEl ? priceEl.textContent : 0),
        image: img ? img.getAttribute('src') : ''
      });
      var label = btn.querySelector('.front');
      if (label) {
        var old = label.textContent;
        label.textContent = 'Added!';
        setTimeout(function () { label.textContent = old; }, 1000);
      }
      toast('Added "' + name + '" to your cart');
    });
  });

  // keep the badge in sync when the cart changes in another tab
  window.addEventListener('storage', updateBadge);
})();
