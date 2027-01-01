/* SHOPVERSE order confirmation page with demo email previews. */
SV.pageInit("cart.html");
document.addEventListener("DOMContentLoaded", function () {
  var o = SV.store.getOrder(SV.qs("id"));
  var root = document.getElementById("order-root");
  if (!o) {
    root.innerHTML = '<div class="empty"><h2>Order not found</h2><p>Check the link or view your <a href="account.html">order history</a>.</p></div>';
    return;
  }
  var steps = ["Pending", "Confirmed", "Shipped", "Delivered"];
  var doneIdx = o.status === "Cancelled" ? -1 : steps.indexOf(o.status);
  root.innerHTML =
    '<div style="text-align:center;padding:1rem 0 2rem">' +
      '<p style="color:var(--ok);font-weight:600">✓ Order placed successfully</p>' +
      '<h1 style="margin:.3rem 0">Order ' + o.id + '</h1>' +
      '<p style="color:var(--muted)">Placed ' + new Date(o.date).toLocaleString() + ' · Payment: ' + o.payment + ' (' + o.paymentStatus + ')</p>' +
      '<p class="status ' + o.status + '" style="margin-top:.6rem;display:inline-block">' + o.status + '</p>' +
    '</div>' +
    (o.status !== "Cancelled" ? '<ol class="timeline">' + steps.map(function (s, i) {
      return '<li class="' + (i <= doneIdx ? "done" : "") + '">' + s + '</li>';
    }).join("") + '</ol>' : '') +
    '<div class="table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr></thead><tbody>' +
      o.items.map(function (i) { return '<tr><td>' + SV.esc(i.name) + '</td><td>' + SV.money(i.price) + '</td><td>' + i.qty + '</td><td>' + SV.money(i.price * i.qty) + '</td></tr>'; }).join("") +
      '</tbody></table></div>' +
    '<div class="summary" style="max-width:360px;margin:1.2rem 0">' +
      '<div class="summary-row"><span>Subtotal</span><span>' + SV.money(o.subtotal) + '</span></div>' +
      '<div class="summary-row"><span>Shipping</span><span>' + (o.shipping ? SV.money(o.shipping) : "Free") + '</span></div>' +
      (o.discount ? '<div class="summary-row" style="color:var(--ok)"><span>Discount</span><span>−' + SV.money(o.discount) + '</span></div>' : "") +
      '<div class="summary-row summary-total"><span>Total</span><span>' + SV.money(o.total) + '</span></div>' +
    '</div>' +
    '<h2>Delivery to</h2>' +
    '<p>' + SV.esc(o.customer.name) + '<br>' + SV.esc(o.customer.address) + ', ' + SV.esc(o.customer.city) + '<br>' + SV.esc(o.customer.phone) + ' · ' + SV.esc(o.customer.email) + '</p>' +
    (o.customer.notes ? '<p style="color:var(--muted)">Notes: ' + SV.esc(o.customer.notes) + '</p>' : '') +
    '<p class="demo-note">Demo only — no real emails are sent. These are previews of the notifications a live store would send.</p>' +
    '<div class="email-preview"><h3>Customer confirmation (preview)</h3>' +
      '<p>Hi ' + SV.esc(o.customer.name.split(" ")[0]) + ',</p>' +
      '<p>Thanks for your order ' + o.id + '. Your total is ' + SV.money(o.total) + ', payable by cash on delivery. We will confirm your order shortly.</p>' +
      '<p>— TEAM SHOPVERSE</p></div>' +
    '<div class="email-preview" style="margin-top:1rem"><h3>Admin notification (preview)</h3>' +
      '<p>To: ' + SV.ADMIN_EMAIL + '</p>' +
      '<p>New order ' + o.id + ' from ' + SV.esc(o.customer.name) + ' (' + SV.esc(o.customer.city) + '), total ' + SV.money(o.total) + ', ' + o.items.length + ' item(s), payment: cash on delivery.</p></div>' +
    '<div style="display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1.5rem">' +
      '<a class="btn" href="shop.html">Continue shopping</a>' +
      '<a class="btn ghost" href="account.html">View order history</a>' +
    '</div>';
});