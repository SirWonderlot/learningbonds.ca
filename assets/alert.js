// Learning Access Grant: "Alert me when available".
// The button opens a small email form under it. The address is sent to a Google Sheet
// through Apps Script (sheet/alerts.gs), one row per sign-up: date, email, page.
// Until ENDPOINT is filled in, the form only shows the thank-you message (mock-up mode).
(function () {
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycby23bncytAhCkSJ5Wezcl6j5r17NBkpW6Dl42g2AkOe1YmjMgSA7bGCpstPwI0nVig/exec';
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.querySelectorAll('.alert-toggle').forEach(function (btn) {
    var form = document.getElementById(btn.getAttribute('aria-controls'));
    if (!form) return;
    var input = form.querySelector('input[type="email"]');
    var msg = form.querySelector('.alert-msg');

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      form.hidden = open;
      if (!open) input.focus();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (!EMAIL.test(email)) {
        msg.className = 'alert-msg error';
        msg.textContent = 'Please enter a valid email address.';
        input.focus();
        return;
      }
      if (ENDPOINT) {
        try {
          fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ email: email, page: location.host + location.pathname }) });
        } catch (err) { /* offline */ }
      }
      form.querySelector('.alert-row').hidden = true;
      form.querySelector('label').hidden = true;
      msg.className = 'alert-msg';
      msg.textContent = 'Thank you. We will email you when the Learning Access Grant is available.';
    });
  });
})();
