/* SHOPVERSE Authentication Module */
const SVAuth = (function () {
  const ADMIN_EMAIL = "admin@shopverse.pk";
  const ADMIN_PASSWORD = "afham99"; // updated password

  // Store logged‑in user info in localStorage
  function setSession(user) {
    localStorage.setItem("sv_session", JSON.stringify(user));
  }

  function getSession() {
    const data = localStorage.getItem("sv_session");
    return data ? JSON.parse(data) : null;
  }

  function clearSession() {
    localStorage.removeItem("sv_session");
  }

  // Login function used by login.html
  function login(email, password) {
    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      setSession({ role: "admin", email: ADMIN_EMAIL });
      window.location.href = "admin.html";
    } else {
      // Show error without revealing which field is wrong
      const err = document.getElementById("login-error");
      if (err) {
        err.textContent = "Invalid email or password.";
        err.style.display = "block";
      }
    }
  }

  // Logout helper (used in admin header and other pages)
  function logout() {
    clearSession();
    window.location.href = "login.html";
  }

  // Expose public API
  return {
    login,
    logout,
    getSession,
    isAdmin: () => {
      const sess = getSession();
      return sess && sess.role === "admin";
    },
  };
})();

// Attach login handler if login page is present
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = loginForm.querySelector("input[name='email']").value;
      const password = loginForm.querySelector("input[name='password']").value;
      SVAuth.login(email, password);
    });
  }

  // If a protected page (admin.html) loads and user is not admin, redirect to login
  if (document.body.dataset.protected === "admin") {
    if (!SVAuth.isAdmin()) {
      window.location.href = "login.html";
    }
  }
});