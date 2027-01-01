/* SHOPVERSE cart page: quantities, remove, coupon, totals. */
SV.pageInit("cart.html");
document.addEventListener("DOMContentLoaded", function () {
  var coupon = { code: null, discount: 0 };
  function render() {
    var items = SV.store.cart();
    var box = document.getElementById("cart-items");
    if (!items.length) {
      box.innerHTML = '<div class="empty"><h2>Your cart is empty</h2><p>Explore the catalogue and add something you love.</p><a class="btn" href="shop.html">Start shopping</a></div>';
      document.getElementById("cart-summary").innerHTML = "";
      return;
    }
    box.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead><tbody>' +
      items.map(function (i) {
        var p = SV.store.product(i.id);
        return '<tr><td><a href="product.html?id=' + p.id + '" style="display:flex;gap:.8rem;align-items:center;text-decoration:none"><img src="' + SV.img(p.seeds[0]) + '" alt="" width="52" height="52" style="border-radius:8px">' + SV.esc(p.name) + '</a></td>' +
          '<td>' + SV.money(p.price) + '</td>' +
          '<td><div class="qty"><button type="button" data-dec="' + p.id + '" aria-label="Decrease">−</button><span>' + i.qty + '</span><button type="button" data-inc="' + p.id + '" aria-label="Increase">+</button></div></td>' +
          '<td>' + SV.money(p.price * i.qty) + '</td>' +
          '<td><button type="button" class="btn small danger" data-rm="' + p.id + '">Remove</button></td></tr>';
      }).join("") + '</tbody></table></div>';

    var t = SV.store.totals();
    var total = t.subtotal + t.shipping - coupon.discount;
    document.getElementById("cart-summary").innerHTML =
      '<h2>Order summary</h2>' +
      '<div class="summary-row"><span>Subtotal (' + t.items + ' items)</span><span>' + SV.money(t.subtotal) + '</span></div>' +
      '<div class="summary-row"><span>Shipping</span><span>' + (t.shipping ? SV.money(t.shipping) : "Free") + '</span></div>' +
      (coupon.discount ? '<div class="summary-row" style="color:var(--ok)"><span>Coupon ' + coupon.code + '</span><span>−' + SV.money(coupon.discount) + '</span></div>' : "") +
      '<div class="summary-row summary-total"><span>Total</span><span>' + SV.money(total) + '</span></div>' +
      '<form id="coupon-form" style="display:flex;gap:.5rem;margin:1rem 0"><input id="coupon-input" placeholder="Coupon code" aria-label="Coupon code"><button class="btn small dark" type="submit">Apply</button></form>' +
      '<p class="err" id="coupon-msg" style="min-height:1em;color:var(--ok)"></p>' +
      '<a class="btn" style="display:block" href="checkout.html">Proceed to checkout</a>' +
      '<a class="btn ghost" style="display:block;margin-top:.6rem" href="shop.html">Continue shopping</a>';

    document.getElementById("coupon-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var res = SV.store.applyCoupon(document.getElementById("coupon-input").value.trim().toUpperCase());
      var msg = document.getElementById("coupon-msg");
      if (res.ok) { coupon = { code: res.code, discount: res.discount }; msg.style.color = "var(--ok)"; }
      else { coupon = { code: null, discount: 0 }; msg.style.color = "var(--err)"; }
      msg.textContent = res.msg;
      render();
    });

    box.querySelectorAll("[data-inc]").forEach(function (b) { b.addEventListener("click", function () { SV.store.setQty(b.dataset.inc, SV.store.cart().filter(function (x) { return x.id === b.dataset.inc; })[0].qty + 1); render(); SV.updateNav(); }); });
    box.querySelectorAll("[data-dec]").forEach(function (b) { b.addEventListener("click", function () {
      var line = SV.store.cart().filter(function (x) { return x.id === b.dataset.dec; })[0];
      if (line.qty === 1) SV.store.removeFromCart(b.dataset.dec); else SV.store.setQty(b.dataset.dec, line.qty - 1);
      render(); SV.updateNav();
    }); });
    box.querySelectorAll("[data-rm]").forEach(function (b) { b.addEventListener("click", function () { SV.store.removeFromCart(b.dataset.rm); render(); SV.updateNav(); SV.toast("Item removed"); }); });
  }
  render();
});