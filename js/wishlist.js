/* SHOPVERSE wishlist page. */
SV.pageInit("wishlist.html");
document.addEventListener("DOMContentLoaded", function () {
  var grid = document.getElementById("wish-grid");
  var list = SV.store.wishlist().map(function (id) { return SV.store.product(id); }).filter(Boolean);
  grid.innerHTML = list.length ? list.map(SV.cardHTML).join("") :
    '<p class="empty" style="grid-column:1/-1"><strong>Your wishlist is empty.</strong><br>Tap the heart on any product to save it here.</p>';
  SV.bindCards(grid); SV.reveal();
});