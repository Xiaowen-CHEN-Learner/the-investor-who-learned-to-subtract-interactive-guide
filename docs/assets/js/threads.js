/*
 * Follow a thread.
 *
 * The page arrives with every thread written out. This script shows one at a
 * time, marks the choice in the picker, and keeps it in the address bar
 * (threads.html#forced) so a thread can be linked to and the Back button works.
 */
(function () {
  'use strict';

  var root = document.querySelector('[data-threads]');
  if (!root) return;

  var sections = Array.prototype.slice.call(root.querySelectorAll('[data-thread]'));
  var links = Array.prototype.slice.call(root.querySelectorAll('[data-thread-link]'));
  var picker = root.querySelector('[data-thread-picker]');
  var toggle = root.querySelector('[data-picker-toggle]');
  var currentLabel = root.querySelector('[data-picker-current]');
  var ids = sections.map(function (s) { return s.id; });
  if (!ids.length) return;

  function idFromHash() {
    var id = '';
    try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { id = ''; }
    return ids.indexOf(id) > -1 ? id : null;
  }

  function setPickerOpen(open) {
    picker.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function show(id, options) {
    var section = null;
    sections.forEach(function (s) {
      s.hidden = s.id !== id;
      if (s.id === id) section = s;
    });
    links.forEach(function (a) {
      if (a.getAttribute('data-thread-link') === id) {
        a.setAttribute('aria-current', 'true');
        currentLabel.textContent = a.querySelector('.picker-name').textContent;
      } else {
        a.removeAttribute('aria-current');
      }
    });
    setPickerOpen(false);
    root.setAttribute('data-current-thread', id);

    if (options && options.reveal && section) {
      // Bring the thread to the reader if it is not already near the top of the screen.
      var top = section.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.5) section.scrollIntoView({ block: 'start' });
      section.focus({ preventScroll: true });
    }
  }

  toggle.hidden = false;
  toggle.addEventListener('click', function () {
    setPickerOpen(!picker.classList.contains('is-open'));
  });

  links.forEach(function (a) {
    a.addEventListener('click', function (event) {
      event.preventDefault();
      var id = a.getAttribute('data-thread-link');
      if (window.location.hash.slice(1) !== id) window.history.pushState(null, '', '#' + id);
      show(id, { reveal: true });
    });
  });

  // Back and Forward, and links that arrive from elsewhere on the page.
  window.addEventListener('popstate', function () {
    show(idFromHash() || ids[0], { reveal: Boolean(idFromHash()) });
  });
  window.addEventListener('hashchange', function () {
    var id = idFromHash();
    if (id && root.getAttribute('data-current-thread') !== id) show(id, { reveal: true });
  });

  var initial = idFromHash();
  show(initial || ids[0], { reveal: false });
  if (initial) {
    // Hiding the other threads moves this one, so line it up once the page has settled.
    window.addEventListener('load', function () {
      document.getElementById(initial).scrollIntoView({ block: 'start' });
    });
  }
})();
