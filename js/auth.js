/* SHOPVERSE login / register (demo, localStorage). */
SV.pageInit("login.html");
document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("auth-root");
  var s = SV.store.session();
  if (s) {
    root.innerHTML = '<p>You are logged in' + (s.admin ? " as admin." : " as " + SV.esc(s.email) + ".") + '</p>' +
      '<div style="display:flex;gap:.8rem;flex-wrap:wrap">' +
      '<a class="btn" href="' + (s.admin ? "admin.html" : "account.html") + '">Go to ' + (s.admin ? "admin dashboard" : "my account") + '</a>' +
      '<button class="btn ghost" id="logout-btn" type="button">Log out</button></div>';
    document.getElementById("logout-btn").addEventListener("click", function () {
      SV.store.logout(); SV.toast("Logged out"); setTimeout(function () { location.href = "index.html"; }, 500);
    });
    return;
  }
  root.innerHTML =
    '<div style="display:flex;gap:.5rem;margin-bottom:1.2rem">' +
      '<button class="btn ghost small" id="tab-login" type="button">Log in</button>' +
      '<button class="btn ghost small" id="tab-reg" type="button">Register</button>' +
    '</div>' +
    '<form class="form" id="auth-form" novalidate>' +
      '<div id="name-field" style="display:none"><label>Full name<input id="a-name" autocomplete="name"></label></div>' +
      '<label>Email<input id="a-email" type="email" autocomplete="email"></label>' +
      '<label>Password<input id="a-pass" type="password" autocomplete="current-password"></label>' +
      '<p class="err" id="a-err"></p>' +
      '<button class="btn" type="submit" id="a-submit">Log in</button>' +
    '</form>' +
    '<p style="color:var(--muted);margin-top:1rem">Just browsing? <a href="shop.html">Continue as guest</a> — guest checkout is always available.</p>';

  var mode = "login";
  function setMode(m) {
    mode = m;
    document.getElementById("name-field").style.display = m === "reg" ? "" : "none";
    document.getElementById("a-submit").textContent = m === "reg" ? "Create account" : "Log in";
    document.getElementById("tab-login").classList.toggle("dark", m === "login");
    document.getElementById("tab-reg").classList.toggle("dark", m === "reg");
  }
  document.getElementById("tab-login").addEventListener("click", function () { setMode("login"); });
  document.getElementById("tab-reg").addEventListener("click", function () { setMode("reg"); });
  setMode("login");

  document.getElementById("auth-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = document.getElementById("a-email").value.trim().toLowerCase();
    var pass = document.getElementById("a-pass").value;
    var name = document.getElementById("a-name").value.trim();
    var err = document.getElementById("a-err"); err.textContent = "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Enter a valid email."; return; }
    if (pass.length < 6) { err.textContent = "Password must be at least 6 characters."; return; }
    if (mode === "reg") {
      if (name.length < 3) { err.textContent = "Enter your full name."; return; }
      var r = SV.store.register(name, email, pass);
      if (!r.ok) { err.textContent = r.msg; return; }
      SV.store.setSession({ email: email, admin: false });
      SV.toast("Account created"); setTimeout(function () { location.href = "account.html"; }, 500);
    } else {
      var l = SV.store.login(email, pass);
      if (!l.ok) { err.textContent = l.msg; return; }
      SV.store.setSession({ email: email, admin: !!l.admin });
      SV.toast("Welcome back"); setTimeout(function () { location.href = l.admin ? "admin.html" : "account.html"; }, 500);
    }
  });
});