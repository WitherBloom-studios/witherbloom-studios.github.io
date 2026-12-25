// Opens and closes the menu on phones.
(function () {
  var b = document.querySelector('.menu'), n = document.getElementById('nav');
  if (!b || !n) return;
  function set(open) {
    b.setAttribute('aria-expanded', open);
    n.classList.toggle('open', open);
  }
  b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
  n.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.top')) set(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && n.classList.contains('open')) { set(false); b.focus(); }
  });
})();
