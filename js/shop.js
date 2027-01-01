/* SHOPVERSE shop page: search, filters, sorting, suggestions. */
SV.pageInit("shop.html");
document.addEventListener("DOMContentLoaded", function () {
  var catBox = document.getElementById("cat-filters");
  catBox.innerHTML = '<label><input type="radio" name="cat" value="all" checked> All categories</label>' +
    SV.CATS.map(function (c) { return '<label><input type="radio" name="cat" value="' + c + '"> ' + c + '</label>'; }).join("");

  var urlCat = SV.qs("cat");
  if (urlCat) {
    var r = catBox.querySelector('input[value="' + urlCat + '"]');
    if (r) r.checked = true;
  }

  function current() {
    return {
      q: document.getElementById("search").value.trim().toLowerCase(),
      cat: (catBox.querySelector("input:checked") || { value: "all" }).value,
      price: (document.querySelector('input[name="price"]:checked') || { value: "all" }).value,
      stock: document.getElementById("in-stock").checked,
      sort: document.getElementById("sort").value
    };
  }
  function filtered() {
    var f = current(), list = SV.store.visible().filter(function (p) {
      if (f.q && (p.name.toLowerCase().indexOf(f.q) < 0 && p.cat.toLowerCase().indexOf(f.q) < 0)) return false;
      if (f.cat !== "all" && p.cat !== f.cat) return false;
      if (f.price === "u2000" && p.price >= 2000) return false;
      if (f.price === "2000-5000" && (p.price < 2000 || p.price > 5000)) return false;
      if (f.price === "o5000" && p.price <= 5000) return false;
      if (f.stock && p.stock < 1) return false;
      return true;
    });
    if (f.sort === "low") list.sort(function (a, b) { return a.price - b.price; });
    if (f.sort === "high") list.sort(function (a, b) { return b.price - a.price; });
    if (f.sort === "rating") list.sort(function (a, b) { return b.rating - a.rating; });
    return list;
  }
  function render() {
    var list = filtered();
    document.getElementById("result-count").textContent = list.length + " product" + (list.length === 1 ? "" : "s") + " found — sample products / demo data";
    var grid = document.getElementById("shop-grid");
    grid.innerHTML = list.length ? list.map(SV.cardHTML).join("") :
      '<p class="empty" style="grid-column:1/-1"><strong>No products match.</strong><br>Try clearing the search or filters.</p>';
    SV.bindCards(grid); SV.reveal();
  }
  ["search", "sort", "in-stock"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", render);
    document.getElementById(id).addEventListener("change", render);
  });
  catBox.addEventListener("change", render);
  document.querySelectorAll('input[name="price"]').forEach(function (r) { r.addEventListener("change", render); });
  SV.searchBox("#search", "#suggest");
  render();
});