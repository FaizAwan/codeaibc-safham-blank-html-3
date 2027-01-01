/* SHOPVERSE customer account: profile, address, order history. */
SV.pageInit("account.html");
document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("account-root");
  var u = SV.store.currentUser();
  if (!u) {
    root.innerHTML = '<div class="empty"><h2>Please log in</h2><p>Log in or register to see your profile and orders. Guests can still <a href="shop.html">shop</a> and check out.</p><a class="btn" href="login.html">Log in</a></div>';
    return;
  }
  var orders = SV.store.orders().filter(function (o) { return o.customer.email === u.email; }).reverse();
  root.innerHTML =
    '<h1 style="margin:0 0 1.4rem">Hi, ' + SV.esc(u.name.split(" ")[0]) + '</h1>' +
    '<div class="cart-layout">' +
    '<div>' +
      '<section><h2>Order history</h2>' +
      (orders.length ? '<div class="table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>' +
        orders.map(function (o) {
          return '<tr><td>' + o.id + '</td><td>' + new Date(o.date).toLocaleDateString() + '</td><td>' + SV.money(o.total) + '</td>' +
            '<td><span class="status ' + o.status + '">' + o.status + '</span></td>' +
            '<td><a class="btn small ghost" href="order.html?id=' + o.id + '">Track</a></td></tr>';
        }).join("") + '</tbody></table></div>'
        : '<p style="color:var(--muted)">No orders yet. Your placed orders will appear here.</p>') +
      '</section>' +
    '</div>' +
    '<aside class="summary"><h2>Profile &amp; address</h2>' +
      '<form class="form" id="profile-form" style="max-width:none">' +
        '<label>Full name<input id="p-name" value="' + SV.esc(u.name) + '" required></label>' +
        '<label>Phone<input id="p-phone" value="' + SV.esc(u.phone || "") + '"></label>' +
        '<label>City<input id="p-city" value="' + SV.esc(u.city || "") + '"></label>' +
        '<label>Saved address<textarea id="p-address" rows="3">' + SV.esc(u.address || "") + '</textarea></label>' +
        '<p class="err" id="p-msg" style="color:var(--ok)"></p>' +
        '<button class="btn" type="submit">Save changes</button>' +
      '</form>' +
      '<button class="btn ghost" id="acc-logout" style="margin-top:.8rem;width:100%">Log out</button>' +
    '</aside></div>';

  document.getElementById("profile-form").addEventListener("submit", function (e) {
    e.preventDefault();
    SV.store.updateProfile({
      name: document.getElementById("p-name").value.trim(),
      phone: document.getElementById("p-phone").value.trim(),
      city: document.getElementById("p-city").value.trim(),
      address: document.getElementById("p-address").value.trim()
    });
    document.getElementById("p-msg").textContent = "Saved.";
    SV.toast("Profile updated");
  });
  document.getElementById("acc-logout").addEventListener("click", function () {
    SV.store.logout(); location.href = "index.html";
  });
});