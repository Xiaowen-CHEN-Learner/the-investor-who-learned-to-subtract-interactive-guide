/*
 * Small behaviors shared by every page.
 *   - the Chapters menu in the header closes on Escape and when you click away
 *   - the strikes on the home page draw themselves once
 * Everything here is an enhancement. The pages work without it.
 */
(function () {
  'use strict';

  // --- Chapters menu ------------------------------------------------------------
  var menus = Array.prototype.slice.call(document.querySelectorAll('details[data-menu]'));

  menus.forEach(function (menu) {
    var summary = menu.querySelector('summary');

    document.addEventListener('click', function (event) {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });

    menu.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        summary.focus();
      }
    });
  });

  // --- Home page: draw the strikes -------------------------------------------------
  var ledger = document.querySelector('[data-ledger]');
  if (ledger) {
    // Two frames, so the browser paints the un-struck state before the transition starts.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        ledger.classList.add('is-struck');
      });
    });
  }
})();
