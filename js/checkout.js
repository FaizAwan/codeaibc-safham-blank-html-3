/* SHOPVERSE checkout: validated form, coupon, COD, order creation. */
SV.pageInit("cart.html");
document.addEventListener("DOMContentLoaded", function () {
  var t = SV.store.totals();
  var coupon = { code: null, discount: 0 };
  var urlCoupon = SV.qs("coupon");
  if (urlCoupon) { var r = SV.store.applyCoupon(urlCoupon); if (r.ok) coupon = { code: r.code, discount: r.discount }; }
  var u = SV.store.currentUser();

  if (!SV.store.cart().length) {
    document.getElementById("checkout-root").innerHTML = '<div class="empty"><h2>Nothing to check out</h2><p>Your cart is empty.</p><a class="btn" href="shop.html">Go to shop</a></div>';
    return;
  }

  document.getElementById("checkout-form-wrap").innerHTML =
    '<form class="form form-wide" id="co-form" novalidate>' +
    '<h2>Delivery details</h2>' +
    (u ? '<p class="demo-note">Checking out as ' + SV.esc(u.name) + ' (' + SV.esc(u.email) + ').</p>' : '<p class="demo-note">You are checking out as a guest. You can also <a href="login.html">log in</a> to save your order history.</p>') +
    '<label>Full name<input id="f-name" autocomplete="name" value="' + (u ? SV.esc(u.name) : "") + '" required></label><p class="err" data-err="f-name"></p>' +
    '<label>Email<input id="f-email" type="email" autocomplete="email" value="' + (u ? SV.esc(u.email) : "") + '" required></label><p class="err" data-err="f-email"></p>' +
    '<label>Phone (03xxxxxxxxx)<input id="f-phone" inputmode="tel" value="' + (u ? SV.esc(u.phone || "") : "") + '" required></label><p class="err" data-err="f-phone"></p>' +
    '<label>City<input id="f-city" value="' + (u ? SV.esc(u.city || "") : "") + '" required></label><p class="err" data-err="f-city"></p>' +
    '<label>Complete address<textarea id="f-address" rows="3" required>' + (u ? SV.esc(u.address || "") : "") + '</textarea></label><p class="err" data-err="f-address"></p>' +
    '<label>Order notes (optional)<textarea id="f-notes" rows="2"></textarea></label>' +
    '<h2>Payment</h2>' +
    '<label style="display:flex;gap:.6rem;align-items:center"><input type="radio" name="pay" value="COD" checked> Cash on Delivery — pay when your order arrives</label>' +
    '<p class="err" id="form-error"></p>' +
    '<button class="btn" type="submit" style="justify-self:start">Place order</button>' +
    '</form>';

  function renderSummary() {
    t = SV.store.totals();
    var total = t.subtotal + t.shipping - coupon.discount;
    document.getElementById("checkout-summary").innerHTML =
      '<h2>Your order</h2>' +
      SV.store.cart().map(function (i) {
        var p = SV.store.product(i.id);
        return '<div class="summary-row"><span>' + SV.esc(p.name) + ' × ' + i.qty + '</span><span>' + SV.money(p.price * i.qty) + '</span></div>';
      }).join("") +
      '<div class="summary-row" style="margin-top:.6rem"><span>Subtotal</span><span>' + SV.money(t.subtotal) + '</span></div>' +
      '<div class="summary-row"><span>Shipping</span><span>' + (t.shipping ? SV.money(t.shipping) : "Free") + '</span></div>' +
      (coupon.discount ? '<div class="summary-row" style="color:var(--ok)"><span>Coupon ' + coupon.code + '</span><span>−' + SV.money(coupon.discount) + '</span></div>' : "") +
      '<div class="summary-row summary-total"><span>Total</span><span>' + SV.money(total) + '</span></div>';
  }
  renderSummary();

  document.getElementById("co-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = {
      name: document.getElementById("f-name").value.trim(),
      email: document.getElementById("f-email").value.trim(),
      phone: document.getElementById("f-phone").value.trim(),
      city: document.getElementById("f-city").value.trim(),
      address: document.getElementById("f-address").value.trim(),
      notes: document.getElementById("f-notes").value.trim()
    };
    var errs = {};
    if (v.name.length < 3) errs["f-name"] = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errs["f-email"] = "Enter a valid email address.";
    if (!/^0?3\d{9}$/.test(v.phone.replace(/[\s-]/g, ""))) errs["f-phone"] = "Enter a valid Pakistani mobile number, e.g. 03001234567.";
    if (v.city.length < 2) errs["f-city"] = "Enter your city.";
    if (v.address.length < 10) errs["f-address"] = "Enter your complete address.";
    document.querySelectorAll(".err[data-err]").forEach(function (p) { p.textContent = errs[p.dataset.err] || ""; });
    var fe = document.getElementById("form-error"); fe.textContent = "";
    if (Object.keys(errs).length) { fe.textContent = "Please fix the highlighted fields."; return; }

    v.discount = coupon.discount;
    var order = SV.store.placeOrder(v);
    SV.updateNav();
    location.href = "order.html?id=" + encodeURIComponent(order.id);
  });
});