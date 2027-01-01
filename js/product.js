/* SHOPVERSE product detail page: gallery, cart, reviews, related items. */
SV.pageInit("shop.html");
SV.reviews = SV.reviews || {};
SV.reviewsKey = function (id) { return "sv_reviews_" + id; };
SV.getReviews = function (id) { try { return JSON.parse(localStorage.getItem(SV.reviewsKey(id))) || []; } catch (e) { return []; } };
SV.addReview = function (id, r) { var rs = SV.getReviews(id); rs.push(r); localStorage.setItem(SV.reviewsKey(id), JSON.stringify(rs)); };

document.addEventListener("DOMContentLoaded", function () {
  var p = SV.store.product(SV.qs("id"));
  if (!p || p.hidden) {
    document.getElementById("pdp").innerHTML = '<p class="empty"><strong>Product not found.</strong><br><a class="btn" href="shop.html">Back to shop</a></p>';
    return;
  }
  SV.store.pushViewed(p.id);
  document.title = p.name + " — SHOPVERSE";
  document.getElementById("crumb").textContent = p.name;

  var inStock = p.stock > 0;
  /* Gallery: three views of the built-in illustration (or the admin image URL). */
  var views = [0, 1, 2].map(function (v) { return SV.pimg(p, v); });
  document.getElementById("pdp").innerHTML =
    '<div class="gallery"><img id="main-img" src="' + views[0] + '" alt="' + SV.esc(p.name) + '" width="600" height="600">' +
    '<div class="thumbs">' + views.map(function (src, i) {
      return '<img src="' + src + '" alt="' + SV.esc(p.name) + ' view ' + (i + 1) + '" data-src="' + src + '" class="' + (i === 0 ? "on" : "") + '" tabindex="0">';
    }).join("") + '</div></div>' +
    '<div><h1>' + SV.esc(p.name) + '</h1>' +
    '<p class="rating">' + SV.stars(p.rating) + ' ' + p.rating + ' · <a href="#reviews-sec">' + SV.getReviews(p.id).length + ' reviews</a></p>' +
    '<p class="price" style="font-size:1.6rem">' + SV.money(p.price) + (p.oldPrice > p.price ? '<old>' + SV.money(p.oldPrice) + '</old>' : '') + '</p>' +
    '<p>' + SV.esc(p.desc) + '</p>' +
    '<p>' + (inStock ? '<span class="stock-in">In stock — ' + p.stock + ' available</span>' : '<span class="stock-out">Out of stock</span>') + '</p>' +
    '<div class="pdp-meta"><span>Category: ' + p.cat + '</span><span>Payment: Cash on Delivery</span><span>Delivery: 2–4 working days</span></div>' +
    '<div class="card-actions" style="max-width:340px">' +
      '<div class="qty"><button type="button" id="q-minus" aria-label="Decrease quantity">−</button><span id="q-val">1</span><button type="button" id="q-plus" aria-label="Increase quantity">+</button></div>' +
      '<button type="button" class="btn" id="pdp-add"' + (inStock ? "" : " disabled") + '>Add to cart</button>' +
      '<button type="button" class="wish-btn" id="pdp-wish" data-wish="' + p.id + '" aria-label="Toggle wishlist">' + (SV.store.wishlist().indexOf(p.id) > -1 ? "♥" : "♡") + '</button>' +
    '</div></div>';

  var qty = 1, qVal = document.getElementById("q-val");
  document.getElementById("q-minus").addEventListener("click", function () { qty = Math.max(1, qty - 1); qVal.textContent = qty; });
  document.getElementById("q-plus").addEventListener("click", function () { qty = Math.min(Math.max(1, p.stock), qty + 1); qVal.textContent = qty; });
  document.getElementById("pdp-add").addEventListener("click", function () {
    if (SV.store.addToCart(p.id, qty)) { SV.toast("Added to cart"); SV.updateNav(); }
  });
  document.querySelectorAll(".thumbs img").forEach(function (t) {
    function pick() {
      document.getElementById("main-img").src = t.dataset.src;
      document.querySelectorAll(".thumbs img").forEach(function (x) { x.classList.remove("on"); });
      t.classList.add("on");
    }
    t.addEventListener("click", pick);
    t.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
  });

  function renderReviews() {
    var rs = SV.getReviews(p.id);
    document.getElementById("reviews").innerHTML = rs.length
      ? rs.map(function (r) { return '<div style="border-bottom:1px solid var(--line);padding:.8rem 0"><span class="rating">' + SV.stars(r.rating) + '</span> <strong>' + SV.esc(r.name) + '</strong><p style="margin:.3rem 0 0">' + SV.esc(r.text) + '</p></div>'; }).join("")
      : '<p style="color:var(--muted)">No reviews yet. Be the first to write one.</p>';
  }
  renderReviews();
  document.getElementById("review-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var text = document.getElementById("rev-text").value.trim();
    var err = document.getElementById("rev-err");
    if (text.length < 5) { err.textContent = "Please write at least a few words."; return; }
    err.textContent = "";
    var u = SV.store.currentUser();
    SV.addReview(p.id, { rating: document.getElementById("rev-rating").value, name: u ? u.name : "Guest shopper", text: text });
    document.getElementById("rev-text").value = "";
    renderReviews(); SV.toast("Thanks for your review!");
  });

  var related = SV.store.visible().filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
  if (!related.length) related = SV.store.visible().filter(function (x) { return x.id !== p.id; });
  var grid = document.getElementById("related-grid");
  grid.innerHTML = related.slice(0, 4).map(SV.cardHTML).join("");
  SV.bindCards(grid); SV.reveal();
});