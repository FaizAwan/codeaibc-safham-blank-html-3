/* SHOPVERSE shared UI: login gate, nav counts, toasts, money, cards, illustrations, search suggestions, email previews, reveal. */
var SV = window.SV || {};

/* ---- Login gate: every page (except login/admin) requires a session or guest flag. ---- */
SV.gate = function () {
  var page = location.pathname.split("/").pop() || "index.html";
  if (page === "login.html" || page === "admin.html") return; /* admin has its own gate */
  if (SV.store.session()) return;
  var guest = false;
  try { guest = !!localStorage.getItem("sv_guest"); } catch (e) {}
  if (!guest) location.replace("login.html");
};
SV.gate();

/* Logout always clears session + guest flag and returns to the login page. */
(function () {
  var _logout = SV.store.logout;
  SV.store.logout = function () {
    _logout();
    try { localStorage.removeItem("sv_guest"); } catch (e) {}
    location.href = "login.html";
  };
})();

SV.money = function (n) { return SV.CURRENCY + " " + Number(n).toLocaleString("en-PK"); };
SV.qs = function (k) { return new URLSearchParams(location.search).get(k); };
SV.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
SV.toast = function (msg) {
  var t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2200);
};
SV.stars = function (r) {
  var full = Math.round(r), s = "";
  for (var i = 1; i <= 5; i++) s += i <= full ? "★" : "☆";
  return s;
};
/* Built-in product illustration: an inline SVG data URI — white / electric-blue
   gradient panel with the product's emoji icon, name and category. No network
   requests, so it always loads offline. Admin-pasted image URLs win; an empty
   URL falls back to this illustration. */
SV.illustration = function (p, view) {
  var v = view || 0;
  /* three slight gradient variants so the product gallery has distinct views */
  var stops = [
    ["#ffffff", "#dce8ff"],
    ["#eef4ff", "#c7dbff"],
    ["#ffffff", "#e4e9ff"]
  ][v % 3];
  var name = SV.esc(p.name.length > 26 ? p.name.slice(0, 24) + "…" : p.name);
  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600" role="img" aria-label="' + SV.esc(p.name) + '">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + stops[0] + '"/><stop offset="1" stop-color="' + stops[1] + '"/>' +
    '</linearGradient></defs>' +
    '<rect width="600" height="600" fill="url(#g)"/>' +
    '<circle cx="470" cy="130" r="150" fill="#0047ff" opacity="0.08"/>' +
    '<circle cx="120" cy="500" r="110" fill="#0047ff" opacity="0.06"/>' +
    '<text x="300" y="330" font-size="190" text-anchor="middle" dominant-baseline="middle">' + (p.icon || "🛍️") + '</text>' +
    '<text x="300" y="470" font-family="Arial, sans-serif" font-size="30" font-weight="bold" fill="#0a0a0a" text-anchor="middle">' + name + '</text>' +
    '<text x="300" y="512" font-family="Arial, sans-serif" font-size="22" fill="#0047ff" text-anchor="middle">' + SV.esc(p.cat) + '</text>' +
    '</svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
};
/* Resolve a product's image: custom URL from admin, else the built-in illustration. */
SV.pimg = function (p, view) {
  if (p && p.seeds && p.seeds[0] && /^https?:\/\//i.test(p.seeds[0])) return p.seeds[0];
  return SV.illustration(p, view);
};
SV.cardHTML = function (p) {
  var out = p.stock < 1 ? '<span class="stock-out">Out of stock</span>' : '<span class="stock-in">In stock (' + p.stock + ')</span>';
  var wish = SV.store.wishlist().indexOf(p.id) > -1;
  var img = '<img class="card-img" src="' + SV.pimg(p, 0) + '" alt="' + SV.esc(p.name) + '" loading="lazy" width="600" height="600">';
  return '<article class="card reveal">' +
    '<a href="product.html?id=' + p.id + '">' +
      (p.oldPrice > p.price ? '<div style="position:relative">' + img + '<span class="tag" style="position:absolute;top:.7rem;left:.7rem">Sale</span></div>' : img) +
    '</a>' +
    '<div class="card-body">' +
      '<span class="card-cat">' + SV.esc(p.cat) + '</span>' +
      '<a class="card-title" href="product.html?id=' + p.id + '">' + SV.esc(p.name) + '</a>' +
      '<span class="price">' + SV.money(p.price) + (p.oldPrice > p.price ? '<old>' + SV.money(p.oldPrice) + '</old>' : '') + '</span>' +
      '<span class="rating">' + SV.stars(p.rating) + ' ' + p.rating + '</span>' +
      out +
      '<div class="card-actions">' +
        '<button type="button" class="btn small add-cart" data-id="' + p.id + '"' + (p.stock < 1 ? " disabled" : "") + '>Add to cart</button>' +
        '<button type="button" class="wish-btn' + (wish ? " on" : "") + '" data-wish="' + p.id + '" aria-label="Toggle wishlist">' + (wish ? "♥" : "♡") + '</button>' +
      '</div>' +
    '</div></article>';
};
SV.bindCards = function (root) {
  (root || document).querySelectorAll(".add-cart").forEach(function (b) {
    b.addEventListener("click", function () {
      if (SV.store.addToCart(b.dataset.id, 1)) { SV.toast("Added to cart"); SV.updateNav(); }
      else SV.toast("Sorry, this item is out of stock.");
    });
  });
  (root || document).querySelectorAll("[data-wish]").forEach(function (b) {
    b.addEventListener("click", function () {
      var on = SV.store.toggleWish(b.dataset.wish);
      b.classList.toggle("on", on); b.textContent = on ? "♥" : "♡";
      SV.toast(on ? "Saved to wishlist" : "Removed from wishlist"); SV.updateNav();
    });
  });
};
SV.updateNav = function () {
  var c = document.getElementById("cart-count"), w = document.getElementById("wish-count");
  if (c) c.textContent = SV.store.cartCount();
  if (w) w.textContent = SV.store.wishlist().length;
};
SV.header = function (active) {
  var s = SV.store.session();
  var links = [
    ['index.html', 'Home'], ['shop.html', 'Shop'], ['wishlist.html', 'Wishlist'],
    ['cart.html', 'Cart'], ['account.html', s ? 'Account' : 'Login']
  ];
  var html = '<a class="logo" href="index.html">SHOP<span>VERSE</span></a>' +
    '<button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>' +
    '<nav class="nav" id="nav" aria-label="Main">' +
    links.map(function (l) {
      var extra = "";
      if (l[0] === "cart.html") extra = '<span class="count-badge" id="cart-count">0</span>';
      if (l[0] === "wishlist.html") extra = '<span class="count-badge" id="wish-count">0</span>';
      return '<a href="' + l[0] + '"' + (l[0] === active ? ' class="active"' : '') + ' aria-label="' + l[1] + '">' + l[1] + extra + '</a>';
    }).join("") +
    (s && s.admin ? '<a class="pill" href="admin.html">Admin</a>' : '<a class="pill" href="shop.html">Shop now</a>') +
    '</nav>';
  var h = document.getElementById("site-header");
  h.innerHTML = html; h.className = "site-header";
  h.insertAdjacentHTML("afterbegin", '<a class="skip" href="#main">Skip to content</a>');
  document.getElementById("menu-btn").addEventListener("click", function () {
    var n = document.getElementById("nav"); var open = n.classList.toggle("open");
    this.setAttribute("aria-expanded", open);
  });
  SV.updateNav();
};
SV.footer = function () {
  var y = new Date().getFullYear();
  document.getElementById("site-footer").innerHTML =
    '<div class="footer-grid">' +
    '<div><h3>SHOPVERSE</h3><p>Premium shopping, demo edition. All products are sample / demo data.</p></div>' +
    '<div><h3>Shop</h3><a href="shop.html">All products</a><a href="shop.html?cat=Electronics">Electronics</a><a href="shop.html?cat=Fashion">Fashion</a><a href="shop.html?cat=Home">Home</a></div>' +
    '<div><h3>Company</h3><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy policy</a><a href="terms.html">Terms</a></div>' +
    '<div><h3>Support</h3><p>Email: ' + SV.ADMIN_EMAIL + '</p><p>WhatsApp: +92 348 8392260</p></div>' +
    '</div><p class="footer-line">&copy; ' + y + ' SHOPVERSE. Demo project — sample products / demo data.</p>';
};
SV.reveal = function () {
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .1 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
};
SV.searchBox = function (inputSel, listSel) {
  var input = document.querySelector(inputSel), list = document.querySelector(listSel);
  if (!input) return;
  input.addEventListener("input", function () {
    var q = input.value.trim().toLowerCase();
    if (q.length < 2) { list.style.display = "none"; return; }
    var hits = SV.store.visible().filter(function (p) { return p.name.toLowerCase().indexOf(q) > -1 || p.cat.toLowerCase().indexOf(q) > -1; }).slice(0, 6);
    list.innerHTML = hits.length
      ? hits.map(function (p) { return '<a href="product.html?id=' + p.id + '"><span>' + SV.esc(p.name) + '</span><span>' + SV.money(p.price) + '</span></a>'; }).join("")
      : '<li style="padding:.5rem .6rem;color:var(--muted)">No matches found.</li>';
    list.style.display = "block";
  });
  document.addEventListener("click", function (e) { if (!list.contains(e.target) && e.target !== input) list.style.display = "none"; });
};
/* Full demo email preview for an order — used on the order page and in the admin panel. */
SV.orderEmailHTML = function (o, kind) {
  var isAdmin = kind === "admin";
  var meta = (o.emails || []).filter(function (e) { return e.kind === kind; })[0] || {};
  var rows = o.items.map(function (i) {
    return '<tr><td>' + SV.esc(i.name) + '</td><td>' + SV.money(i.price) + '</td><td>' + i.qty + '</td><td>' + SV.money(i.price * i.qty) + '</td></tr>';
  }).join("");
  var c = o.customer;
  var body;
  if (isAdmin) {
    body = '<p><strong>New order received — action needed: confirm the order.</strong></p>' +
      '<p><strong>Order ID:</strong> ' + o.id + '<br><strong>Date:</strong> ' + new Date(o.date).toLocaleString() + '</p>' +
      '<p><strong>Customer:</strong> ' + SV.esc(c.name) + '<br><strong>Email:</strong> ' + SV.esc(c.email) + '<br><strong>Phone:</strong> ' + SV.esc(c.phone) + '<br>' +
      '<strong>City:</strong> ' + SV.esc(c.city) + '<br><strong>Address:</strong> ' + SV.esc(c.address) + '<br>' +
      '<strong>Order notes:</strong> ' + (c.notes ? SV.esc(c.notes) : "None") + '</p>' +
      '<div class="table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Line total</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p><strong>Subtotal:</strong> ' + SV.money(o.subtotal) + '<br><strong>Shipping:</strong> ' + (o.shipping ? SV.money(o.shipping) : "Free") + '<br>' +
      '<strong>Discount:</strong> ' + (o.discount ? "−" + SV.money(o.discount) : "None") + '<br><strong>Grand total:</strong> ' + SV.money(o.total) + '</p>' +
      '<p><strong>Payment method:</strong> ' + o.payment + '<br><strong>Payment status:</strong> ' + o.paymentStatus + '<br><strong>Order status:</strong> ' + o.status + '</p>';
  } else {
    body = '<p>Hi ' + SV.esc(c.name.split(" ")[0]) + ',</p>' +
      '<p>Thank you for shopping at SHOPVERSE! Your order <strong>' + o.id + '</strong> has been received.</p>' +
      '<div class="table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Line total</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p><strong>Subtotal:</strong> ' + SV.money(o.subtotal) + ' · <strong>Shipping:</strong> ' + (o.shipping ? SV.money(o.shipping) : "Free") +
      (o.discount ? ' · <strong>Discount:</strong> −' + SV.money(o.discount) : '') + '<br><strong>Grand total:</strong> ' + SV.money(o.total) + '</p>' +
      '<p><strong>Payment:</strong> ' + o.payment + ' (' + o.paymentStatus + ') — please keep the exact amount ready at delivery.</p>' +
      '<p>Delivering to: ' + SV.esc(c.address) + ', ' + SV.esc(c.city) + '. We will update you at every step.</p>' +
      '<p>— TEAM SHOPVERSE</p>';
  }
  return '<div class="email-preview"><h3>' + (isAdmin ? "Admin notification" : "Customer confirmation") + ' (preview)</h3>' +
    '<p><strong>To:</strong> ' + (meta.to || (isAdmin ? SV.ADMIN_EMAIL : SV.esc(c.email))) + '<br>' +
    '<strong>Subject:</strong> ' + SV.esc(meta.subject || (isAdmin ? "New SHOPVERSE order #" + o.id : "Your SHOPVERSE order confirmation")) + '<br>' +
    '<strong>Date:</strong> ' + new Date(meta.date || o.date).toLocaleString() + '</p>' + body + '</div>';
};
SV.pageInit = function (active) {
  document.addEventListener("DOMContentLoaded", function () {
    /* Announcement bar at the very top of every page. */
    if (!document.querySelector(".announce")) {
      document.body.insertAdjacentHTML("afterbegin",
        '<div class="announce" role="note">Cash on Delivery all over Pakistan • Coupon SV10 = 10% off • WhatsApp +92 348 8392260</div>');
    }
    SV.header(active); SV.footer(); SV.reveal();
    var wa = document.createElement("a");
    wa.className = "wa-btn"; wa.href = "https://wa.me/" + SV.WHATSAPP;
    wa.target = "_blank"; wa.rel = "noopener"; wa.setAttribute("aria-label", "Chat on WhatsApp"); wa.textContent = "WA";
    document.body.appendChild(wa);
  });
};