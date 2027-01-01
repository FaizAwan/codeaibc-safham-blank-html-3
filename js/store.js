/* SHOPVERSE store: localStorage-backed cart, wishlist, orders, users, products. Demo only — data stays in this browser. */
var SV = window.SV || {};
SV.store = (function () {
  "use strict";
  /* v3 product key: re-seeds the 50-product catalogue with built-in SVG
     illustrations for returning visitors, without touching orders, cart,
     wishlist or accounts. */
  var KEYS = { products: "sv_products_v3", cart: "sv_cart", wish: "sv_wish", orders: "sv_orders", users: "sv_users", session: "sv_session", viewed: "sv_viewed", msgs: "sv_msgs" };
  function get(k, fb) { try { return JSON.parse(localStorage.getItem(k)) || fb; } catch (e) { return fb; } }
  function set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

  function products() {
    var p = get(KEYS.products, null);
    if (!p || p.length < SV.SEED_PRODUCTS.length) { p = SV.SEED_PRODUCTS.slice(); set(KEYS.products, p); }
    return p;
  }
  function saveProducts(list) { set(KEYS.products, list); }
  function product(id) { return products().filter(function (p) { return p.id === id; })[0] || null; }
  /* Products shown to shoppers: hidden admin products are excluded everywhere. */
  function visible() { return products().filter(function (p) { return !p.hidden; }); }

  function cart() { return get(KEYS.cart, []); }
  function cartCount() { return cart().reduce(function (n, i) { return n + i.qty; }, 0); }
  function addToCart(id, qty) {
    var p = product(id); if (!p || p.hidden || p.stock < 1) return false;
    var c = cart(), line = c.filter(function (i) { return i.id === id; })[0];
    var add = qty || 1;
    if (line) line.qty = Math.min(line.qty + add, p.stock); else c.push({ id: id, qty: Math.min(add, p.stock) });
    set(KEYS.cart, c); return true;
  }
  function setQty(id, qty) {
    var c = cart();
    c.forEach(function (i) { if (i.id === id) i.qty = Math.max(1, Math.min(qty, (product(id) || { stock: 99 }).stock)); });
    set(KEYS.cart, c);
  }
  function removeFromCart(id) { set(KEYS.cart, cart().filter(function (i) { return i.id !== id; })); }
  function clearCart() { set(KEYS.cart, []); }

  function wishlist() { return get(KEYS.wish, []); }
  function toggleWish(id) {
    var w = wishlist();
    if (w.indexOf(id) > -1) { w = w.filter(function (x) { return x !== id; }); }
    else { w.push(id); }
    set(KEYS.wish, w); return w.indexOf(id) > -1;
  }

  function viewed() { return get(KEYS.viewed, []); }
  function pushViewed(id) {
    var v = viewed().filter(function (x) { return x !== id; });
    v.unshift(id); set(KEYS.viewed, v.slice(0, 6));
  }

  function totals() {
    var c = cart(), items = 0, subtotal = 0;
    c.forEach(function (i) {
      var p = product(i.id); if (!p) return;
      subtotal += p.price * i.qty; items += i.qty;
    });
    var shipping = subtotal > 5000 || subtotal === 0 ? 0 : 250;
    return { items: items, subtotal: subtotal, shipping: shipping, discount: 0, total: subtotal + shipping };
  }
  function applyCoupon(code) {
    var c = SV.COUPONS[code]; var t = totals();
    if (!c) return { ok: false, msg: "That coupon code is not valid." };
    if (t.subtotal < c.min) return { ok: false, msg: "This coupon needs a minimum order of Rs. " + c.min + "." };
    var d = c.type === "percent" ? Math.round(t.subtotal * c.value / 100) : c.value;
    return { ok: true, discount: d, code: code, msg: "Coupon applied: " + c.label };
  }

  function users() { return get(KEYS.users, []); }
  function register(name, email, pass, address) {
    var u = users();
    if (u.some(function (x) { return x.email === email; })) return { ok: false, msg: "An account with this email already exists." };
    u.push({ name: name, email: email, pass: btoa(pass), address: address || "", phone: "", city: "" });
    set(KEYS.users, u); return { ok: true };
  }
  /* Customer login only — the admin account is handled by SV.checkAdminPassword
     in auth.js, so no admin password is stored here. */
  function login(email, pass) {
    var u = users().filter(function (x) { return x.email === email && x.pass === btoa(pass); })[0];
    return u ? { ok: true, user: u } : { ok: false, msg: "Wrong email or password." };
  }
  function session() { return get(KEYS.session, null); }
  function setSession(s) { set(KEYS.session, s); }
  function logout() { set(KEYS.session, null); }
  function currentUser() {
    var s = session(); if (!s || s.admin) return null;
    return users().filter(function (x) { return x.email === s.email; })[0] || null;
  }
  function updateProfile(patch) {
    var u = users(); var s = session(); if (!s) return;
    u.forEach(function (x) { if (x.email === s.email) Object.assign(x, patch); });
    set(KEYS.users, u);
  }

  function orders() { return get(KEYS.orders, []); }
  function nextOrderId() {
    var n = orders().length + 1;
    return "SV-2027-" + String(n).padStart(3, "0");
  }
  function placeOrder(details) {
    var t = totals();
    var lines = cart().map(function (i) {
      var p = product(i.id);
      return { id: i.id, name: p.name, price: p.price, qty: i.qty };
    });
    var order = {
      id: nextOrderId(), date: new Date().toISOString(),
      customer: details, items: lines,
      subtotal: t.subtotal, shipping: t.shipping,
      discount: details.discount || 0,
      total: t.subtotal + t.shipping - (details.discount || 0),
      payment: "Cash on Delivery", paymentStatus: "Unpaid",
      status: "Pending",
      /* Demo email log, saved with the order. Full previews are rendered by SV.orderEmailHTML. */
      emails: [
        { kind: "admin", to: SV.ADMIN_EMAIL, subject: "", date: new Date().toISOString(), status: "Demo / Preview" },
        { kind: "customer", to: details.email, subject: "Your SHOPVERSE order confirmation", date: new Date().toISOString(), status: "Demo / Preview" }
      ]
    };
    order.emails[0].subject = "New SHOPVERSE order #" + order.id;
    var os = orders(); os.push(order); set(KEYS.orders, os);
    /* reduce stock */
    var ps = products();
    cart().forEach(function (i) {
      ps.forEach(function (p) { if (p.id === i.id) p.stock = Math.max(0, p.stock - i.qty); });
    });
    saveProducts(ps);
    clearCart();
    return order;
  }
  function getOrder(id) { return orders().filter(function (o) { return o.id === id; })[0] || null; }
  function updateOrder(id, patch) {
    var os = orders();
    os.forEach(function (o) { if (o.id === id) Object.assign(o, patch); });
    set(KEYS.orders, os);
  }
  function saveProduct(p) {
    var ps = products(); var found = false;
    ps = ps.map(function (x) { if (x.id === p.id) { found = true; return p; } return x; });
    if (!found) ps.push(p);
    saveProducts(ps);
  }
  function deleteProduct(id) {
    saveProducts(products().filter(function (p) { return p.id !== id; }));
    removeFromCart(id);
  }
  function setHidden(id, hidden) {
    var ps = products();
    ps.forEach(function (p) { if (p.id === id) p.hidden = !!hidden; });
    saveProducts(ps);
    if (hidden) removeFromCart(id);
  }
  function messages() { return get(KEYS.msgs, []); }
  function saveMessage(m) { var ms = messages(); ms.push(m); set(KEYS.msgs, ms); }

  return {
    products: products, visible: visible, product: product, saveProducts: saveProducts,
    cart: cart, cartCount: cartCount, addToCart: addToCart, setQty: setQty,
    removeFromCart: removeFromCart, clearCart: clearCart, totals: totals, applyCoupon: applyCoupon,
    wishlist: wishlist, toggleWish: toggleWish, viewed: viewed, pushViewed: pushViewed,
    register: register, login: login, session: session, setSession: setSession,
    logout: logout, currentUser: currentUser, updateProfile: updateProfile,
    orders: orders, placeOrder: placeOrder, getOrder: getOrder, updateOrder: updateOrder,
    saveProduct: saveProduct, deleteProduct: deleteProduct, setHidden: setHidden,
    messages: messages, saveMessage: saveMessage
  };
})();