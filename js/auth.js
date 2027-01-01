/* SHOPVERSE unified authentication: one session key (sv_session via SV.store)
   shared by login.html, admin.html and customer accounts.
   Admin: admin@shopverse.pk (password never displayed anywhere on the site). */
document.addEventListener("DOMContentLoaded", function () {
  var loginForm = document.getElementById("login-form");
  var regForm = document.getElementById("register-form");
  var errLogin = document.getElementById("login-error");
  var errReg = document.getElementById("register-error");

  function showErr(el, msg) {
    if (el) { el.textContent = msg; el.style.display = "block"; }
  }

  /* Tab switching between Log in and Register */
  document.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("[data-tab]").forEach(function (x) { x.classList.toggle("on", x === b); });
      var isLogin = b.dataset.tab === "login";
      document.getElementById("tab-login").style.display = isLogin ? "block" : "none";
      document.getElementById("tab-register").style.display = isLogin ? "none" : "block";
    });
  });

  /* "Continue as guest" (the link in the login hint): sets the guest flag so
     the gate in ui.js lets the visitor browse, then goes to the home page. */
  document.querySelectorAll('a[href="checkout.html"]').forEach(function (a) {
    if (a.textContent.indexOf("guest") > -1) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        try { localStorage.setItem("sv_guest", "1"); } catch (err) {}
        window.location.href = "index.html";
      });
    }
  });

  /* One form handles both admin and customer login.
     Admin email + matching password -> admin dashboard; customers -> account page. */
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = loginForm.querySelector("input[name='email']").value.trim().toLowerCase();
      var password = loginForm.querySelector("input[name='password']").value;
      if (!email || !password) { showErr(errLogin, "Please enter your email and password."); return; }

      /* Admin path: the same session shape admin.html checks ({admin:true}). */
      if (email === SV.ADMIN_LOGIN_EMAIL && SV.checkAdminPassword(password)) {
        SV.store.setSession({ admin: true, email: SV.ADMIN_LOGIN_EMAIL });
        window.location.href = "admin.html";
        return;
      }

      /* Customer path (never matches the admin account). */
      var res = SV.store.login(email, password);
      if (!res.ok) { showErr(errLogin, "Invalid email or password."); return; }
      SV.store.setSession({ admin: false, email: email });
      window.location.href = "account.html";
    });
  }

  if (regForm) {
    regForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("r-name").value.trim();
      var email = document.getElementById("r-email").value.trim().toLowerCase();
      var pass = document.getElementById("r-pass").value;
      var address = document.getElementById("r-address").value.trim();
      if (name.length < 3) { showErr(errReg, "Please enter your full name."); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showErr(errReg, "Enter a valid email address."); return; }
      if (pass.length < 4) { showErr(errReg, "Password must be at least 4 characters."); return; }
      var res = SV.store.register(name, email, pass, address);
      if (!res.ok) { showErr(errReg, res.msg); return; }
      SV.store.setSession({ admin: false, email: email });
      window.location.href = "account.html";
    });
  }
});