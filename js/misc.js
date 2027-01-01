/* SHOPVERSE static pages: shared init + contact form demo. */
SV.pageInit(null);
document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("c-name").value.trim();
    var email = document.getElementById("c-email").value.trim();
    var msg = document.getElementById("c-msg").value.trim();
    var err = document.getElementById("c-err"); err.textContent = "";
    if (name.length < 2) { err.textContent = "Please enter your name."; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Enter a valid email."; return; }
    if (msg.length < 5) { err.textContent = "Please write a message."; return; }
    SV.store.saveMessage({ name: name, email: email, msg: msg, date: new Date().toISOString() });
    document.getElementById("contact-preview").innerHTML =
      '<p class="demo-note" style="margin-top:1.5rem">Message saved (demo). Below is a preview of the email the store team would receive.</p>' +
      '<div class="email-preview"><h3>Email preview</h3><p>To: ' + SV.ADMIN_EMAIL + '</p><p>From: ' + SV.esc(name) + ' &lt;' + SV.esc(email) + '&gt;</p><p>' + SV.esc(msg) + '</p></div>';
    form.reset();
    SV.toast("Message sent (demo)");
  });
});