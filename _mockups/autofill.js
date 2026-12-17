// Mock-up helper: fills in an example family (Ontario, Emma 11 and Noah 4, income under the
// limit, no RESP) and opens the results, so the results page can be looked at straight away.
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function set(el, v) { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); }
  set($('#province'), 'ON');
  set($('#kids'), '2');
  $('#adults-q > .quiz-options .quiz-opt[data-value="no"]').click();
  var kids = [['Emma', '11', 'F'], ['Noah', '4', 'M']];
  document.querySelectorAll('#kid-rows .kid-row').forEach(function (row, i) {
    var k = kids[i], n = $('.kid-name', row);
    n.value = k[0]; n.dispatchEvent(new Event('input', { bubbles: true }));
    set($('.kid-age', row), k[1]);
  });
  document.querySelectorAll('#kid-rows .kid-row').forEach(function (row, i) {
    $('.mf .quiz-opt[data-value="' + kids[i][2] + '"]', row).click();
  });
  $('#income-below').click();
  document.querySelectorAll('#resp-rows .resp-row').forEach(function (row) {
    $('.quiz-opt[data-value="no"]', row).click();
  });
  $('#quiz').requestSubmit();
  // Jump to the new section so it is the first thing seen.
  setTimeout(function () {
    var t = document.getElementById('additional');
    if (t && !/noscroll/.test(location.search)) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 24);
  }, 50);
})();
