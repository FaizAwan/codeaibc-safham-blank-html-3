/* SHOPVERSE home page logic. */
SV.pageInit("index.html");
document.addEventListener("DOMContentLoaded", function () {
  var ps = SV.store.visible();
  function render(sel, list) {
    var el = document.querySelector(sel);
    if (!el) return;
    el.innerHTML = list.length ? list.map(SV.cardHTML).join("") : '<p class="empty">Nothing here yet — open a product to see it appear.</p>';
    SV.bindCards(el); SV.reveal();
  }
  render("#featured-grid", ps.filter(function (p) { return p.featured; }).slice(0, 4));
  render("#best-grid", ps.filter(function (p) { return p.bestseller; }).slice(0, 4));
  var viewed = SV.store.viewed().map(function (id) { return SV.store.product(id); }).filter(function (p) { return p && !p.hidden; });
  render("#viewed-grid", viewed.slice(0, 4));
  document.querySelector("#cats").innerHTML = SV.CATS.map(function (c) {
    var n = ps.filter(function (p) { return p.cat === c; }).length;
    return '<a class="reveal" href="shop.html?cat=' + encodeURIComponent(c) + '"><h3>' + c + '</h3><p>' + n + ' products</p></a>';
  }).join("");
});