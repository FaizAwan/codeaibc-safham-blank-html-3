/* SHOPVERSE admin dashboard: overview, products CRUD + hide/show, orders, customers, email notifications. */
SV.pageInit("admin.html");
document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("admin-root");
  var s = SV.store.session();
  if (!s || !s.admin) {
    /* No credentials are ever displayed here — just a link to the login page. */
    root.innerHTML = '<div class="empty"><h2>Admin access required</h2><p>Please sign in with your admin account to open the dashboard.</p><a class="btn" href="login.html">Go to login</a></div>';
    return;
  }
  var view = "overview";
  var nav = ["overview", "products", "orders", "customers", "emails"];
  var productQuery = "";

  function render() {
    var orders = SV.store.orders(), products = SV.store.products();
    var customers = [];
    try { customers = JSON.parse(localStorage.getItem("sv_users")) || []; } catch (e) {}
    var revenue = orders.filter(function (o) { return o.status !== "Cancelled"; }).reduce(function (n, o) { return n + o.total; }, 0);
    var html = '<h1 style="margin:0 0 1.4rem">Admin dashboard</h1><div class="admin-layout">' +
      '<nav class="admin-nav" aria-label="Admin sections">' +
      nav.map(function (n) { return '<button type="button" data-view="' + n + '" class="' + (view === n ? "on" : "") + '">' + (n === "emails" ? "Email notifications" : n[0].toUpperCase() + n.slice(1)) + '</button>'; }).join("") +
      '<button type="button" id="admin-logout">Log out</button></nav><div id="admin-body"></div></div>';
    root.innerHTML = html;
    root.querySelectorAll("[data-view]").forEach(function (b) { b.addEventListener("click", function () { view = b.dataset.view; render(); }); });
    document.getElementById("admin-logout").addEventListener("click", function () { SV.store.logout(); location.href = "index.html"; });
    var body = document.getElementById("admin-body");
    if (view === "overview") body.innerHTML = renderOverview(orders, products, customers, revenue);
    if (view === "products") { body.innerHTML = renderProducts(products); bindProducts(); }
    if (view === "orders") { body.innerHTML = renderOrders(orders); bindOrders(); }
    if (view === "customers") body.innerHTML = renderCustomers(customers, orders);
    if (view === "emails") { body.innerHTML = renderEmails(orders); bindEmails(orders); }
  }

  function renderOverview(orders, products, customers, revenue) {
    var pending = orders.filter(function (o) { return o.status === "Pending"; }).length;
    var hidden = products.filter(function (p) { return p.hidden; }).length;
    return '<div class="kpis">' +
      '<div class="kpi"><p>Total orders</p><strong>' + orders.length + '</strong></div>' +
      '<div class="kpi"><p>Products</p><strong>' + products.length + '</strong></div>' +
      '<div class="kpi"><p>Hidden products</p><strong>' + hidden + '</strong></div>' +
      '<div class="kpi"><p>Registered customers</p><strong>' + customers.length + '</strong></div>' +
      '<div class="kpi"><p>Revenue (excl. cancelled)</p><strong>' + SV.money(revenue) + '</strong></div>' +
      '</div>' +
      '<p style="color:var(--muted)">' + pending + ' order(s) awaiting confirmation. Sample products / demo data — stored in this browser only.</p>';
  }

  function renderProducts(products) {
    var q = productQuery.toLowerCase();
    var list = products.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) > -1 || p.cat.toLowerCase().indexOf(q) > -1; });
    return '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.8rem;margin-bottom:1rem">' +
      '<h2 style="margin:0">Products (' + products.length + ')</h2><button class="btn small" id="new-product" type="button">Add product</button></div>' +
      '<input id="admin-p-search" type="search" placeholder="Search by name or category…" aria-label="Search products" value="' + SV.esc(productQuery) + '" style="font:inherit;padding:.55rem .9rem;border:1px solid var(--line);border-radius:999px;width:100%;max-width:340px;margin-bottom:1rem">' +
      '<div id="product-form"></div>' +
      (list.length ? '<div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>' +
      list.map(function (p) {
        return '<tr><td>' + SV.esc(p.name) + '</td><td>' + SV.esc(p.cat) + '</td><td>' + SV.money(p.price) + '</td><td>' + p.stock + '</td>' +
          '<td>' + (p.hidden ? '<span class="tag">Hidden</span>' : '<span class="tag blue">Listed</span>') + '</td>' +
          '<td style="white-space:nowrap"><button class="btn small ghost" data-edit="' + p.id + '" type="button">Edit</button> ' +
          '<button class="btn small ghost" data-toggle="' + p.id + '" type="button">' + (p.hidden ? "Show" : "Hide") + '</button> ' +
          '<button class="btn small danger" data-del="' + p.id + '" type="button">Delete</button></td></tr>';
      }).join("") + '</tbody></table></div>'
      : '<p class="empty">No products match "' + SV.esc(productQuery) + '".</p>');
  }

  function bindProducts() {
    var search = document.getElementById("admin-p-search");
    search.addEventListener("input", function () { productQuery = search.value; renderProductsIntoBody(); });
    var formBox = document.getElementById("product-form");
    function productForm(p) {
      p = p || { id: "p" + Date.now(), name: "", cat: SV.CATS[0], icon: "🛍️", price: 0, oldPrice: 0, stock: 0, rating: 4, featured: false, bestseller: false, hidden: false, desc: "", seeds: ["", "", ""] };
      formBox.innerHTML = '<form class="form form-wide" id="pf" style="margin-bottom:1.4rem">' +
        '<h2>' + (SV.store.product(p.id) ? "Edit" : "Add") + ' product</h2>' +
        '<label>Name<input id="pf-name" value="' + SV.esc(p.name) + '" required></label>' +
        '<label>Category<select id="pf-cat">' + SV.CATS.map(function (c) { return '<option' + (c === p.cat ? " selected" : "") + '>' + c + '</option>'; }).join("") + '</select></label>' +
        '<label>Price (Rs.)<input id="pf-price" type="number" min="0" value="' + p.price + '" required></label>' +
        '<label>Old price (Rs., 0 = no sale)<input id="pf-old" type="number" min="0" value="' + (p.oldPrice || 0) + '"></label>' +
        '<label>Stock<input id="pf-stock" type="number" min="0" value="' + p.stock + '" required></label>' +
        '<label>Image URL (leave empty to use the built-in illustration)<input id="pf-img" value="' + SV.esc(p.seeds[0] || "") + '" placeholder="https://…"></label>' +
        '<label>Illustration emoji (used when no image URL)<input id="pf-icon" value="' + SV.esc(p.icon || "🛍️") + '" maxlength="4"></label>' +
        '<label>Description<textarea id="pf-desc" rows="2">' + SV.esc(p.desc) + '</textarea></label>' +
        '<label style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" id="pf-feat"' + (p.featured ? " checked" : "") + '> Featured</label>' +
        '<label style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" id="pf-best"' + (p.bestseller ? " checked" : "") + '> Best seller</label>' +
        '<label style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" id="pf-hide"' + (p.hidden ? " checked" : "") + '> Hidden (not listed on the site)</label>' +
        '<p class="err" id="pf-err"></p>' +
        '<div style="display:flex;gap:.6rem"><button class="btn" type="submit">Save</button><button class="btn ghost" type="button" id="pf-cancel">Cancel</button></div>' +
        '</form>';
      document.getElementById("pf-cancel").addEventListener("click", function () { formBox.innerHTML = ""; });
      document.getElementById("pf").addEventListener("submit", function (e) {
        e.preventDefault();
        var name = document.getElementById("pf-name").value.trim();
        var price = Number(document.getElementById("pf-price").value);
        if (name.length < 3 || price <= 0) { document.getElementById("pf-err").textContent = "Enter a name and a price above zero."; return; }
        var img = document.getElementById("pf-img").value.trim();
        SV.store.saveProduct({
          id: p.id, name: name, cat: document.getElementById("pf-cat").value,
          icon: document.getElementById("pf-icon").value.trim() || "🛍️",
          price: price, oldPrice: Number(document.getElementById("pf-old").value) || 0,
          stock: Number(document.getElementById("pf-stock").value),
          rating: p.rating || 4, featured: document.getElementById("pf-feat").checked,
          bestseller: document.getElementById("pf-best").checked,
          hidden: document.getElementById("pf-hide").checked,
          desc: document.getElementById("pf-desc").value.trim() || "Sample product description.",
          seeds: [img, img, img]
        });
        SV.toast("Product saved"); render();
      });
    }
    document.getElementById("new-product").addEventListener("click", function () { productForm(null); });
    document.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () { productForm(SV.store.product(b.dataset.edit)); window.scrollTo({ top: 0, behavior: "smooth" }); });
    });
    document.querySelectorAll("[data-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = SV.store.product(b.dataset.toggle);
        SV.store.setHidden(p.id, !p.hidden);
        SV.toast(SV.store.product(p.id).hidden ? "Product is now hidden" : "Product is now listed");
        render();
      });
    });
    document.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (confirm("Delete this product? This cannot be undone.")) { SV.store.deleteProduct(b.dataset.del); SV.toast("Product deleted"); render(); }
      });
    });
  }
  /* Re-render only the products view body while typing in the search box. */
  function renderProductsIntoBody() {
    var body = document.getElementById("admin-body");
    body.innerHTML = renderProducts(SV.store.products());
    bindProducts();
  }

  function renderOrders(orders) {
    if (!orders.length) return '<h2>Orders</h2><p style="color:var(--muted)">No orders yet. Place one from the shop to see it here.</p>';
    return '<h2>Orders</h2>' + orders.slice().reverse().map(function (o) {
      return '<details style="border:1px solid var(--line);border-radius:var(--r-sm);padding:.8rem 1rem;margin-bottom:.8rem">' +
        '<summary style="cursor:pointer"><strong>' + o.id + '</strong> — ' + SV.esc(o.customer.name) + ' — ' + SV.money(o.total) +
        ' <span class="status ' + o.status + '">' + o.status + '</span></summary>' +
        '<p style="color:var(--muted)">' + SV.esc(o.customer.email) + ' · ' + SV.esc(o.customer.phone) + ' · ' + SV.esc(o.customer.address) + ', ' + SV.esc(o.customer.city) + '</p>' +
        '<ul>' + o.items.map(function (i) { return '<li>' + SV.esc(i.name) + ' × ' + i.qty + ' — ' + SV.money(i.price * i.qty) + '</li>'; }).join("") + '</ul>' +
        '<label>Change status <select data-order="' + o.id + '">' +
          ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].map(function (st) { return '<option' + (st === o.status ? " selected" : "") + '>' + st + '</option>'; }).join("") +
        '</select></label>' +
        '<p style="margin:.6rem 0 0"><a class="btn small ghost" href="order.html?id=' + o.id + '">View customer page</a></p>' +
        '</details>';
    }).join("");
  }
  function bindOrders() {
    document.querySelectorAll("[data-order]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        SV.store.updateOrder(sel.dataset.order, { status: sel.value });
        SV.toast("Order " + sel.dataset.order + " → " + sel.value);
        render();
      });
    });
  }

  function renderCustomers(customers, orders) {
    var guests = orders.map(function (o) { return o.customer.email; }).filter(function (e, i, a) { return a.indexOf(e) < 0 && !customers.some(function (c) { return c.email === e; }); });
    return '<h2>Customers</h2>' +
      '<h3>Registered (' + customers.length + ')</h3>' +
      (customers.length ? '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>City</th></tr></thead><tbody>' +
        customers.map(function (c) { return '<tr><td>' + SV.esc(c.name) + '</td><td>' + SV.esc(c.email) + '</td><td>' + SV.esc(c.city || "—") + '</td></tr>'; }).join("") + '</tbody></table></div>'
        : '<p style="color:var(--muted)">No registered customers yet.</p>') +
      '<h3 style="margin-top:1.4rem">Guest order emails (' + guests.length + ')</h3>' +
      (guests.length ? '<ul>' + guests.map(function (g) { return '<li>' + SV.esc(g) + '</li>'; }).join("") + '</ul>' : '<p style="color:var(--muted)">None yet.</p>');
  }

  function renderEmails(orders) {
    if (!orders.length) return '<h2>Email notifications</h2><p style="color:var(--muted)">No orders yet — every placed order generates two demo email entries here (admin + customer).</p>';
    var rows = orders.slice().reverse().map(function (o) {
      return (o.emails || []).map(function (e) {
        return '<tr><td>' + new Date(e.date).toLocaleString() + '</td><td>' + SV.esc(e.to) + '</td><td>' + SV.esc(e.subject) + '</td>' +
          '<td>' + o.id + '</td><td>' + SV.money(o.total) + '</td><td><span class="tag">' + e.status + '</span></td>' +
          '<td><button class="btn small ghost" data-email="' + o.id + '" data-kind="' + e.kind + '" type="button">View</button></td></tr>';
      }).join("");
    }).join("");
    return '<h2>Email notifications</h2>' +
      '<p class="demo-note">Demo preview — real email sending needs backend / email service setup later; no email was actually sent.</p>' +
      '<div class="table-wrap"><table><thead><tr><th>Date / time</th><th>To</th><th>Subject</th><th>Order</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div id="email-view" style="margin-top:1.2rem"></div>';
  }
  function bindEmails(orders) {
    document.querySelectorAll("[data-email]").forEach(function (b) {
      b.addEventListener("click", function () {
        var o = SV.store.getOrder(b.dataset.email);
        var box = document.getElementById("email-view");
        box.innerHTML = '<p class="demo-note">Demo preview — real email sending needs backend / email service setup later; no email was actually sent.</p>' + SV.orderEmailHTML(o, b.dataset.kind);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  render();
});