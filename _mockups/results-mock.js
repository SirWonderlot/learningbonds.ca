// Mock-up: reshapes the results the tool draws (one line per child heading, family total,
// children listed in the programs table). The real version would be drawn this way directly.
(function () {
  var kids = [['Emma', 11], ['Noah', 4]], total = 0;
  document.querySelectorAll('#kid-results .kid-result').forEach(function (k) {
    var h = k.querySelector('h3'), amt = k.querySelector('.result-total');
    if (amt) {
      total += +amt.textContent.replace(/[^0-9]/g, '');
      h.textContent = h.textContent + ' ' + amt.textContent;
      amt.remove();
    }
  });
  var eb = document.querySelector('#result > .eyebrow');
  if (total) eb.insertAdjacentHTML('afterend', '<p class="fam-total">Your family could collect up to $' + total.toLocaleString('en-CA') + '</p>');
  function fill(sel, list, sep) {
    document.querySelectorAll(sel).forEach(function (el) { el.innerHTML = list.join(el.classList.contains('inl') ? ', ' : '<br>') || '&ndash;'; });
  }
  var lag = kids.filter(function (k) { return k[1] >= 9 && k[1] <= 17; }).map(function (k) { return k[0]; });
  var ap = kids.filter(function (k) { return k[1] <= 18; }).map(function (k) { return k[0]; });
  fill('#lag-kids, .lag-kids', lag); fill('#ap-kids-new, .ap-kids', ap);
  // Open at the programs section when there is one.
  var t = document.getElementById('programs-new');
  if (t && !/noscroll/.test(location.search)) setTimeout(function () { window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 24); }, 80);
})();
