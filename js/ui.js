/* SHOPVERSE shared UI: nav counts, toasts, money, cards, search suggestions, reveal animations. */
var SV = window.SV || {};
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
SV.cardHTML = function (p) {
  var out = p.stock < 1 ? '<span class="stock-out">Out of stock</span>' : '<span class="stock-in">In stock (' + p.stock + ')</span>';
  var wish = SV.store.wishlist().indexOf(p.id) > -1;
  return '<article class="card reveal">' +
    '<a href="product.html?id=' + p.id + '">' +
      (p.oldPrice > p.price ? '<div class="card-img-wrap" style="position:relative"><img class="card-img" src="' + SV.img(p.seeds[0]) + '" alt="' + SV.esc(p.name) + '" loading="lazy" width="600" height="600"><span class="tag" style="position:absolute;top:.7rem;left:.7rem">Sale</span></div>' : '<img class="card-img" src="' + SV.img(p.seeds[0]) + '" alt="' + SV.esc(p.name) + '" loading="lazy" width="600" height="600">') +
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
    '<div><h3>SHOPVERSE</h3><p>Premium shopping, demo edition. Products shown are sample data.</p></div>' +
    '<div><h3>Shop</h3><a href="shop.html">All products</a><a href="shop.html?cat=Electronics">Electronics</a><a href="shop.html?cat=Fashion">Fashion</a><a href="shop.html?cat=Home">Home</a></div>' +
    '<div><h3>Company</h3><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy policy</a><a href="terms.html">Terms</a></div>' +
    '<div><h3>Support</h3><p>Email: ' + SV.ADMIN_EMAIL + '</p><p>WhatsApp: +92 348 8392260</p></div>' +
    '</div><p style="text-align:center;color:var(--muted);margin-top:2rem">&copy; ' + y + ' SHOPVERSE. Demo project.</p>';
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
    var hits = SV.store.products().filter(function (p) { return p.name.toLowerCase().indexOf(q) > -1 || p.cat.toLowerCase().indexOf(q) > -1; }).slice(0, 6);
    list.innerHTML = hits.length
      ? hits.map(function (p) { return '<a href="product.html?id=' + p.id + '"><span>' + SV.esc(p.name) + '</span><span>' + SV.money(p.price) + '</span></a>'; }).join("")
      : '<li style="padding:.5rem .6rem;color:var(--muted)">No matches found.</li>';
    list.style.display = "block";
  });
  document.addEventListener("click", function (e) { if (!list.contains(e.target) && e.target !== input) list.style.display = "none"; });
};
SV.pageInit = function (active) {
  document.addEventListener("DOMContentLoaded", function () {
    SV.header(active); SV.footer(); SV.reveal();
    var wa = document.createElement("a");
    wa.className = "wa-btn"; wa.href = "https://wa.me/" + SV.WHATSAPP;
    wa.target = "_blank"; wa.rel = "noopener"; wa.setAttribute("aria-label", "Chat on WhatsApp"); wa.textContent = "WA";
    document.body.appendChild(wa);
  });
};