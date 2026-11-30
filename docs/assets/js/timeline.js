/*
 * The timeline.
 *
 * Two controls are added to the plain list of moments:
 *   - a filter for moments involving Mary, Ray or Lena
 *   - "trace": pick a moment and see everything that led to it and everything
 *     that followed from it, with the rest of the timeline folded down to titles
 *
 * The links between moments are in the HTML (data-leads on each moment).
 */
(function () {
  'use strict';

  var timeline = document.querySelector('[data-timeline]');
  var controls = document.querySelector('[data-timeline-controls]');
  var status = document.querySelector('[data-trace-status]');
  if (!timeline || !controls || !status) return;

  var slice = Array.prototype.slice;
  var moments = slice.call(timeline.querySelectorAll('[data-moment]'));
  var periods = slice.call(timeline.querySelectorAll('.period'));
  var filterButtons = slice.call(controls.querySelectorAll('[data-filter]'));
  var traceButtons = slice.call(timeline.querySelectorAll('[data-trace]'));

  var byId = {};
  var leadsTo = {};
  var ledBy = {};
  moments.forEach(function (m) {
    var id = m.getAttribute('data-moment');
    byId[id] = m;
    leadsTo[id] = (m.getAttribute('data-leads') || '').split(' ').filter(Boolean);
    ledBy[id] = ledBy[id] || [];
  });
  Object.keys(leadsTo).forEach(function (id) {
    leadsTo[id].forEach(function (to) {
      (ledBy[to] = ledBy[to] || []).push(id);
    });
  });

  /** Everything reachable from `start` by following `graph`. */
  function reach(start, graph) {
    var seen = {};
    var stack = (graph[start] || []).slice();
    while (stack.length) {
      var id = stack.pop();
      if (seen[id]) continue;
      seen[id] = true;
      (graph[id] || []).forEach(function (next) { stack.push(next); });
    }
    return Object.keys(seen);
  }

  var filter = 'all';
  var traced = null;

  // --- people filter ---------------------------------------------------------------
  function applyFilter() {
    moments.forEach(function (m) {
      var people = (m.getAttribute('data-people') || '').split(' ');
      m.hidden = filter !== 'all' && people.indexOf(filter) === -1;
    });
    filterButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === filter ? 'true' : 'false');
    });
    periods.forEach(function (p) {
      var old = p.querySelector('.period-empty');
      if (old) old.remove();
      var visible = slice.call(p.querySelectorAll('[data-moment]')).some(function (m) { return !m.hidden; });
      if (!visible) {
        var note = document.createElement('p');
        note.className = 'period-empty';
        var name = controls.querySelector('[data-filter="' + filter + '"]').textContent;
        note.textContent = 'No moments involving ' + name + ' in this stretch.';
        p.querySelector('.moments').insertAdjacentElement('afterend', note);
      }
    });
  }

  filterButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      if (traced) clearTrace(false);
      filter = b.getAttribute('data-filter');
      applyFilter();
    });
  });

  // --- trace --------------------------------------------------------------------------
  function removeTags() {
    slice.call(timeline.querySelectorAll('.trace-tag')).forEach(function (t) { t.remove(); });
    moments.forEach(function (m) { m.classList.remove('trace-on', 'trace-self', 'trace-cause', 'trace-effect'); });
  }

  function tag(moment, text) {
    var p = document.createElement('p');
    p.className = 'trace-tag';
    p.textContent = text;
    moment.insertBefore(p, moment.firstChild);
  }

  function count(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function clearTrace(keepPlace) {
    var was = traced ? byId[traced] : null;
    traced = null;
    timeline.classList.remove('is-tracing');
    controls.classList.remove('is-tracing');
    removeTags();
    traceButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.querySelector('[data-trace-label]').textContent = 'Trace causes and consequences';
    });
    status.textContent = '';
    if (keepPlace && was) was.scrollIntoView({ block: 'center' });
  }

  function trace(id) {
    if (filter !== 'all') {
      filter = 'all';
      applyFilter();
    }
    removeTags();
    traced = id;
    var causes = reach(id, ledBy);
    var effects = reach(id, leadsTo);
    var chosen = byId[id];

    timeline.classList.add('is-tracing');
    controls.classList.add('is-tracing');
    chosen.classList.add('trace-on', 'trace-self');
    tag(chosen, 'The moment you chose');
    causes.forEach(function (c) {
      byId[c].classList.add('trace-on', 'trace-cause');
      tag(byId[c], 'Led to it');
    });
    effects.forEach(function (e) {
      byId[e].classList.add('trace-on', 'trace-effect');
      tag(byId[e], 'Followed from it');
    });

    traceButtons.forEach(function (b) {
      var on = b.getAttribute('data-trace') === id;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.querySelector('[data-trace-label]').textContent = on ? 'Stop tracing' : 'Trace causes and consequences';
    });

    // Status line with a way out.
    status.textContent = '';
    var line = document.createElement('p');
    var title = document.createElement('b');
    title.textContent = chosen.querySelector('h3').textContent;
    line.appendChild(document.createTextNode('Tracing '));
    line.appendChild(title);
    line.appendChild(document.createTextNode(
      ': ' + (causes.length ? count(causes.length, 'earlier moment', 'earlier moments') + ' led to it' : 'nothing earlier leads to it') +
      ', and ' + (effects.length ? count(effects.length, 'later moment', 'later moments') + ' followed from it.' : 'nothing later follows from it.')
    ));
    var clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'trace-clear';
    clear.textContent = 'Show all moments';
    clear.addEventListener('click', function () {
      clearTrace(true);
      var again = chosen.querySelector('[data-trace]');
      if (again) again.focus({ preventScroll: true });
    });
    status.appendChild(line);
    status.appendChild(clear);

    // Folding the other moments moves everything, so bring the chosen one back into view.
    chosen.scrollIntoView({ block: 'center' });
  }

  traceButtons.forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-trace');
      if (traced === id) clearTrace(true);
      else trace(id);
      b.focus({ preventScroll: true });
    });
  });

  // A "Led to" link may point at a moment the filter is hiding. Show everything first.
  timeline.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('.moment-leads a') : null;
    if (!link) return;
    var target = document.getElementById(link.getAttribute('href').slice(1));
    if (target && target.hidden) {
      filter = 'all';
      applyFilter();
    }
  });

  controls.hidden = false;
  applyFilter();

  // The controls stay at the top of the window while the page scrolls. Tell the
  // stylesheet how tall they are, so the headings that stick underneath them and the
  // links that jump to a moment both keep clear.
  function measureBar() {
    document.documentElement.style.setProperty('--sticky-bar', Math.ceil(controls.getBoundingClientRect().height) + 'px');
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measureBar).observe(controls);
  window.addEventListener('resize', measureBar);
  measureBar();
})();
