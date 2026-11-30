/*
 * The three worked examples ("napkins").
 *
 * Each <section data-napkin="..."> arrives with the book's numbers written out in
 * words. This script replaces that with sliders and a live result. All of the
 * arithmetic is in napkin-math.js; this file only reads inputs and draws.
 *
 * Drawing rules followed here (so the charts stay honest and readable):
 *   - one colour per job: blue is "yours" or the first series, grey is context,
 *     red is only ever a loss
 *   - values are always written in text as well as drawn, and every chart has a
 *     table behind "Show the numbers as a table"
 *   - text is never coloured like the data
 */
(function () {
  'use strict';

  var M = window.NapkinMath;
  if (!M) return;

  var slice = Array.prototype.slice;
  var SVG = 'http://www.w3.org/2000/svg';
  var uid = 0;

  // --- formatting -----------------------------------------------------------------

  var MINUS = '−';
  var dollars = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

  function money(n) {
    var rounded = Math.round(n);
    return (rounded < 0 ? MINUS : '') + '$' + dollars.format(Math.abs(rounded));
  }
  /** $50K, $1.2M: for axis ticks only */
  function moneyShort(n) {
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1) + 'M';
    if (n >= 1e4) return '$' + Math.round(n / 1e3) + 'K';
    return '$' + dollars.format(n);
  }
  function fixed(n, digits) {
    return Math.abs(n).toFixed(digits);
  }
  /** 30%, 28.6% */
  function pct(n, digits) {
    return fixed(n, digits == null ? (Math.abs(n % 1) < 1e-9 ? 0 : 1) : digits) + '%';
  }
  /** +30%, −30%, 0% */
  function signedPct(n, digits) {
    var body = pct(n, digits);
    if (Math.abs(n) < 1e-9) return '0%';
    return (n < 0 ? MINUS : '+') + body;
  }

  // --- small DOM helpers ------------------------------------------------------------

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function svg(tag, attrs) {
    var node = document.createElementNS(SVG, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
    return node;
  }
  function append(parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  }
  /**
   * Put freshly built results on the page. The results are rebuilt on every change,
   * so a table the reader has opened is opened again, at the row they had reached.
   */
  function showResult(result, nodes) {
    var old = result.querySelector('details.table-view');
    var wasOpen = !!(old && old.open);
    var reached = old ? old.querySelector('.table-scroll').scrollTop : 0;
    result.textContent = '';
    nodes.forEach(function (node) { if (node) result.appendChild(node); });
    var table = result.querySelector('details.table-view');
    if (table && wasOpen) {
      table.open = true;
      table.querySelector('.table-scroll').scrollTop = reached;
    }
  }
  /** "A <b>bold</b> sentence" built without innerHTML: parts are strings or [text] for bold. */
  function sentence(className, parts) {
    var p = el('p', className);
    parts.forEach(function (part) {
      if (Array.isArray(part)) p.appendChild(el('strong', null, part[0]));
      else p.appendChild(document.createTextNode(part));
    });
    return p;
  }

  /** A labelled slider with a live read-out. */
  function slider(opts) {
    var id = 'f' + ++uid;
    var field = el('div', 'field');
    var top = el('div', 'field-top');
    var label = el('label', null, opts.label);
    label.htmlFor = id;
    var out = el('output');
    out.htmlFor = id;
    var input = el('input');
    input.type = 'range';
    input.id = id;
    input.min = opts.min;
    input.max = opts.max;
    input.step = opts.step;
    input.value = opts.value;
    input.setAttribute('data-input', opts.name);
    function sync() {
      var text = opts.format(Number(input.value));
      out.textContent = text;
      input.setAttribute('aria-valuetext', text);
    }
    input.addEventListener('input', function () {
      sync();
      opts.onChange();
    });
    sync();
    append(top, label, out);
    append(field, top, input);
    if (opts.hint) field.appendChild(el('span', 'field-hint', opts.hint));
    return {
      root: field,
      input: input,
      get: function () { return Number(input.value); },
      set: function (v) { input.value = v; sync(); },
    };
  }

  function figure(label, value, note, hero) {
    var f = el('p', 'figure' + (hero ? ' figure-hero' : ''));
    append(f, el('span', 'figure-label', label), el('span', 'figure-value', value));
    if (note) f.appendChild(el('span', 'figure-note', note));
    return f;
  }

  /** "These are the book's numbers" / "You have changed the numbers" + reset button. */
  function stateBar(onReset) {
    var bar = el('div', 'state');
    var text = el('p', 'state-text');
    var reset = el('button', 'reset', 'Reset to the book’s numbers');
    reset.type = 'button';
    reset.setAttribute('data-reset', '');
    reset.addEventListener('click', onReset);
    append(bar, text, reset);
    return {
      root: bar,
      update: function (isBook) {
        text.textContent = isBook ? 'These are the book’s numbers.' : 'You have changed the numbers.';
        reset.disabled = isBook;
      },
    };
  }

  /** A quiet, delayed announcement for screen readers, so dragging a slider is not a stream of speech. */
  function announcer() {
    var node = el('p', 'vh');
    node.setAttribute('aria-live', 'polite');
    var timer = null;
    return {
      root: node,
      say: function (text) {
        clearTimeout(timer);
        timer = setTimeout(function () { node.textContent = text; }, 700);
      },
    };
  }

  /** One tooltip per chart, shown on hover and on keyboard focus. */
  function tooltip(container) {
    var tip = el('div', 'tip');
    tip.hidden = true;
    tip.setAttribute('role', 'presentation');
    container.appendChild(tip);
    return {
      node: tip,
      show: function (content, x, y) {
        tip.textContent = '';
        if (typeof content === 'string') tip.textContent = content;
        else tip.appendChild(content);
        tip.hidden = false;
        var w = tip.offsetWidth;
        var h = tip.offsetHeight;
        var max = container.clientWidth;
        var left = Math.min(Math.max(x - w / 2, 0), Math.max(max - w, 0));
        var top = y - h - 10;
        if (top < -h - 4) top = y + 14;
        tip.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
      },
      hide: function () { tip.hidden = true; },
    };
  }

  function tableView(caption, head, rows) {
    var details = el('details', 'table-view');
    details.appendChild(el('summary', null, 'Show the numbers as a table'));
    var scroll = el('div', 'table-scroll');
    // The table can be taller or wider than its box, so the box has to be reachable
    // and scrollable from the keyboard.
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', caption);
    var table = el('table');
    table.appendChild(el('caption', null, caption));
    var thead = el('thead');
    var tr = el('tr');
    head.forEach(function (h) {
      var th = el('th', null, h);
      th.scope = 'col';
      tr.appendChild(th);
    });
    thead.appendChild(tr);
    var tbody = el('tbody');
    rows.forEach(function (r) {
      var row = el('tr');
      r.forEach(function (cell, i) {
        var c = el(i === 0 ? 'th' : 'td', null, cell);
        if (i === 0) c.scope = 'row';
        row.appendChild(c);
      });
      tbody.appendChild(row);
    });
    append(table, thead, tbody);
    scroll.appendChild(table);
    details.appendChild(scroll);
    return details;
  }

  /**
   * A horizontal bar made of segments, with its values written underneath.
   * segments: [{ cls, value, label }]   scale: the dollar amount that fills the track
   */
  function barRow(name, segments, scale, tip) {
    var row = el('div', 'bar-row');
    row.appendChild(el('span', 'bar-name', name));
    var track = el('div', 'bar-track');
    var key = el('ul', 'bar-key');
    segments.forEach(function (s) {
      if (s.value > 0) {
        var seg = el('span', 'bar-seg ' + s.cls);
        seg.style.flex = '0 0 ' + Math.max((s.value / scale) * 100, 0.6) + '%';
        var text = s.label + ': ' + money(s.value);
        seg.setAttribute('data-tip', text);
        seg.setAttribute('role', 'img');
        seg.setAttribute('aria-label', name + '. ' + text);
        seg.tabIndex = 0;
        var showAt = function () {
          var box = seg.getBoundingClientRect();
          var host = tip.node.parentNode.getBoundingClientRect();
          tip.show(text, box.left - host.left + box.width / 2, box.top - host.top);
        };
        seg.addEventListener('pointerenter', showAt);
        seg.addEventListener('pointerleave', tip.hide);
        seg.addEventListener('focus', showAt);
        seg.addEventListener('blur', tip.hide);
        track.appendChild(seg);
      }
      if (s.value > 0 || s.always) {
        var li = el('li');
        append(li, el('span', 'swatch ' + s.cls), document.createTextNode(s.label + ' '), el('b', null, money(s.value)));
        key.appendChild(li);
      }
    });
    append(row, track, key);
    return row;
  }

  // =================================================================================
  // Chapter 4: borrowed money
  // =================================================================================

  function borrowingNapkin(root, body, defaults) {
    var work = el('div', 'work');
    var controls = el('form', 'controls');
    controls.setAttribute('aria-label', 'Change the numbers in the borrowing example');
    controls.addEventListener('submit', function (e) { e.preventDefault(); });
    var result = el('div', 'result');
    var live = announcer();

    var own = slider({ name: 'own', label: 'Your own money', min: 10000, max: 500000, step: 10000, value: defaults.own, format: money, onChange: update });
    var borrowed = slider({ name: 'borrowed', label: 'Borrowed on top', min: 0, max: 500000, step: 10000, value: defaults.borrowed, format: money, onChange: update });
    var move = slider({ name: 'move', label: 'Then the stock moves', min: -60, max: 60, step: 1, value: defaults.move, format: function (v) { return signedPct(v, 0); }, onChange: update, hint: 'Negative is a fall, positive a rise.' });

    // Optional, and clearly not the book's: a level at which the lender may step in.
    var optional = el('div', 'optional');
    var checkId = 'f' + ++uid;
    var check = el('label', 'check');
    check.htmlFor = checkId;
    var box = el('input');
    box.type = 'checkbox';
    box.id = checkId;
    box.setAttribute('data-input', 'lender');
    append(check, box, document.createTextNode(root.getAttribute('data-lender-title') || 'Add a lender’s line'));
    var optionalText = el('p', 'optional-text', root.getAttribute('data-lender-text') || '');
    var line = slider({ name: 'line', label: 'Lender may step in when your share falls below', min: 10, max: 50, step: 1, value: 30, format: function (v) { return pct(v, 0); }, onChange: update, hint: 'Your share is your own money as a part of what the stock is worth.' });
    line.root.hidden = true;
    optionalText.hidden = true;
    box.addEventListener('change', function () {
      line.root.hidden = !box.checked;
      optionalText.hidden = !box.checked;
      update();
    });
    append(optional, check, optionalText, line.root);

    var state = stateBar(function () {
      own.set(defaults.own);
      borrowed.set(defaults.borrowed);
      move.set(defaults.move);
      box.checked = false;
      line.set(30);
      line.root.hidden = true;
      optionalText.hidden = true;
      update();
    });

    append(controls, own.root, borrowed.root, move.root, optional, state.root);
    append(work, controls, result);
    body.textContent = '';
    append(body, work, live.root);

    function update() {
      var r = M.borrowing({ own: own.get(), borrowed: borrowed.get(), movePct: move.get(), lenderLinePct: box.checked ? line.get() : null });
      var isBook = own.get() === defaults.own && borrowed.get() === defaults.borrowed && move.get() === defaults.move && !box.checked;
      state.update(isBook);

      var dir = r.movePct < 0 ? 'fall' : 'rise';
      var m = pct(r.movePct, 0);
      var parts;
      if (r.movePct === 0) {
        parts = ['Nothing has moved yet. Your ', [money(r.own)], ' controls ', [money(r.before)], ' of stock', r.borrowed > 0 ? ', and ' + money(r.borrowed) + ' of that is owed.' : '.'];
      } else if (r.borrowed === 0) {
        parts = ['With nothing borrowed, a ', [m + ' ' + dir], ' in the stock is a ', [m + ' ' + dir], ' in your money: ', [money(r.equity)], ', from ' + money(r.own) + '.'];
      } else if (r.equity < 0) {
        parts = ['A ', [m + ' fall'], ' takes all of your ' + money(r.own) + ' and leaves ', [money(r.shortfall)], ' of the loan unpaid after everything is sold.'];
      } else if (r.equity === 0) {
        parts = ['A ', [m + ' fall'], ' takes ', ['all of your own money'], '. The stock is now worth exactly the ' + money(r.borrowed) + ' you owe.'];
      } else if (r.movePct < 0) {
        parts = ['A ', [m + ' fall'], ' in the stock takes ', [pct(r.equityChangePct) + ' of your own money'], '. ' + money(r.equity) + ' of your ' + money(r.own) + ' is left, and the loan is still ' + money(r.borrowed) + '.'];
      } else {
        parts = ['A ', [m + ' rise'], ' in the stock adds ', [pct(r.equityChangePct) + ' to your own money'], ': ' + money(r.equity) + ', up from ' + money(r.own) + '. The loan is still ' + money(r.borrowed) + '.'];
      }
      var says = sentence('says', parts);
      says.setAttribute('data-out', 'says');

      var figures = el('div', 'figures');
      append(
        figures,
        figure('Your own money', r.equityChangePct <= -100 ? MINUS + '100%' : signedPct(r.equityChangePct), 'the stock moved ' + signedPct(r.movePct, 0), true),
        figure('Left of your ' + money(r.own), money(r.equityLeft), r.shortfall > 0 ? 'and ' + money(r.shortfall) + ' still owed' : null),
        figure('The loan', money(r.borrowed), r.borrowed > 0 ? 'the same before and after' : 'nothing borrowed'),
        figure('Fall that takes all of your money', pct(-r.wipeoutMovePct), r.borrowed > 0 ? 'with this much borrowed' : 'only if the stock goes to zero')
      );
      figures.children[0].querySelector('.figure-value').setAttribute('data-out', 'equity-change');
      figures.children[1].querySelector('.figure-value').setAttribute('data-out', 'equity-left');
      figures.children[2].querySelector('.figure-value').setAttribute('data-out', 'loan');
      figures.children[3].querySelector('.figure-value').setAttribute('data-out', 'wipeout');

      var chart = el('div', 'chart');
      chart.appendChild(el('p', 'chart-title', 'Who owns what, before and after'));
      var tip = tooltip(chart);
      var scale = Math.max(r.before, r.after, 1);
      var loanCovered = Math.min(r.after, r.borrowed);
      var bars = el('div', 'bars');
      append(
        bars,
        barRow('Before', [
          { cls: 'seg-loan', value: r.borrowed, label: 'The loan' },
          { cls: 'seg-own', value: r.own, label: 'Your own money', always: true },
        ], scale, tip),
        barRow('After the move', [
          { cls: 'seg-loan', value: loanCovered, label: r.shortfall > 0 ? 'Stock left, all of it owed' : 'The loan' },
          { cls: 'seg-own', value: r.equityLeft, label: 'Your own money', always: true },
          { cls: 'seg-gone', value: r.gone, label: 'Gone' },
        ], scale, tip)
      );
      chart.appendChild(bars);

      var lenderOut = null;
      if (r.lender) {
        lenderOut = el('div', 'lender-out');
        lenderOut.setAttribute('data-out', 'lender');
        if (r.lender.belowAtStart) {
          lenderOut.appendChild(sentence(null, ['With this much borrowed, your share of the holdings starts below ', [pct(r.lender.linePct, 0)], '. The lender would have a say from the first day.']));
        } else {
          lenderOut.appendChild(sentence(null, ['Your share would drop below ', [pct(r.lender.linePct, 0)], ' once the stock had fallen about ', [pct(-r.lender.moveAtLinePct, 1)], '.']));
          if (r.equity <= 0) {
            lenderOut.appendChild(sentence('lender-flag', ['At this move nothing of your own is left, so you are far past that point.']));
          } else if (r.lender.crossed) {
            lenderOut.appendChild(sentence('lender-flag', ['At this move your share is ' + pct(r.equitySharePct, 1) + ', which is past that point. From here the choice of when to sell is no longer only yours.']));
          } else {
            lenderOut.appendChild(sentence(null, ['At this move your share is ' + pct(r.equitySharePct, 1) + ', still above the line.']));
          }
        }
      }

      var table = tableView('Borrowing example, in dollars', ['Item', 'Before', 'After the move'], [
        ['Stock value', money(r.before), money(r.after)],
        ['The loan', money(r.borrowed), money(r.borrowed)],
        ['Your own money', money(r.own), money(r.equity)],
        ['Change in your own money', '', r.own > 0 ? signedPct(r.equityChangePct) : ''],
      ]);

      showResult(result, [says, figures, chart, lenderOut, table]);
      live.say(says.textContent);
    }

    update();
  }

  // =================================================================================
  // Chapter 5: three doors into one company
  // =================================================================================

  function lookThroughNapkin(root, body, defaults) {
    var work = el('div', 'work');
    var controls = el('form', 'controls');
    controls.setAttribute('aria-label', 'Change the numbers in the three doors example');
    controls.addEventListener('submit', function (e) { e.preventDefault(); });
    var result = el('div', 'result');
    var live = announcer();
    var weight = function (v) { return pct(v, v % 1 === 0 ? 0 : 1); };

    var fund1 = slider({ name: 'fund1', label: 'In the first fund', min: 0, max: 100000, step: 1000, value: defaults.fund1, format: money, onChange: update });
    var weight1 = slider({ name: 'weight1', label: 'Share of that fund in Company A', min: 0, max: 25, step: 0.5, value: defaults.weight1, format: weight, onChange: update });
    var fund2 = slider({ name: 'fund2', label: 'In the second fund', min: 0, max: 100000, step: 1000, value: defaults.fund2, format: money, onChange: update });
    var weight2 = slider({ name: 'weight2', label: 'Share of that fund in Company A', min: 0, max: 25, step: 0.5, value: defaults.weight2, format: weight, onChange: update });
    var direct = slider({ name: 'direct', label: 'Company A held directly', min: 0, max: 50000, step: 500, value: defaults.direct, format: money, onChange: update });

    var state = stateBar(function () {
      fund1.set(defaults.fund1); weight1.set(defaults.weight1);
      fund2.set(defaults.fund2); weight2.set(defaults.weight2);
      direct.set(defaults.direct);
      update();
    });

    var g1 = el('fieldset', 'fieldset');
    append(g1, el('legend', null, 'First fund'), fund1.root, weight1.root);
    var g2 = el('fieldset', 'fieldset');
    append(g2, el('legend', null, 'Second fund'), fund2.root, weight2.root);
    var g3 = el('fieldset', 'fieldset');
    append(g3, el('legend', null, 'Your own shares'), direct.root);
    g1.style.borderTop = '0';
    g1.style.paddingTop = '0';
    append(controls, g1, g2, g3, state.root);
    append(work, controls, result);
    body.textContent = '';
    append(body, work, live.root);

    function term(value, label, extra) {
      var t = el('span', 'sum-term' + (extra ? ' ' + extra : ''));
      append(t, el('span', 'sum-value', value), el('span', 'sum-label', label));
      return t;
    }

    function update() {
      var r = M.lookThrough({ fund1: fund1.get(), weight1: weight1.get(), fund2: fund2.get(), weight2: weight2.get(), direct: direct.get() });
      var isBook = fund1.get() === defaults.fund1 && weight1.get() === defaults.weight1 && fund2.get() === defaults.fund2 && weight2.get() === defaults.weight2 && direct.get() === defaults.direct;
      state.update(isBook);

      var says;
      if (r.viaFunds === 0) {
        says = sentence('says', ['Neither fund holds Company A, so the statement is right: you own ', [money(r.total)], ' of it.']);
      } else {
        says = sentence('says', ['Your statement shows ', [money(r.direct)], ' of Company A. Counting every door, you own ', [money(r.total)], '.']);
      }
      says.setAttribute('data-out', 'says');

      var sum = el('div', 'sum');
      sum.setAttribute('role', 'math');
      sum.setAttribute('aria-label', money(r.via1) + ' through the first fund, plus ' + money(r.via2) + ' through the second fund, plus ' + money(r.direct) + ' held directly, equals ' + money(r.total));
      var total = term(money(r.total), 'of Company A in all', 'sum-total');
      total.querySelector('.sum-value').setAttribute('data-out', 'total');
      append(
        sum,
        term(money(r.via1), 'through the first fund'), el('span', 'sum-op', '+'),
        term(money(r.via2), 'through the second fund'), el('span', 'sum-op', '+'),
        term(money(r.direct), 'held directly'), el('span', 'sum-op', '='),
        total
      );
      slice.call(sum.children).forEach(function (c) { c.setAttribute('aria-hidden', 'true'); });

      var figures = el('div', 'figures');
      append(
        figures,
        figure('Company A, as the statement shows it', pct(r.statementPct, 1), 'of these three holdings'),
        figure('Company A, counting every door', pct(r.lookThroughPct, 1), 'of these three holdings'),
        figure('Arriving through funds', pct(r.viaFundsShareOfTotalPct, 0), 'of your Company A exposure')
      );
      figures.children[0].querySelector('.figure-value').setAttribute('data-out', 'statement-pct');
      figures.children[1].querySelector('.figure-value').setAttribute('data-out', 'look-through-pct');

      var chart = el('div', 'chart');
      chart.appendChild(el('p', 'chart-title', 'Where Company A sits in each holding'));
      var tip = tooltip(chart);
      var scale = Math.max(r.fund1, r.fund2, r.direct, r.total, 1);
      var bars = el('div', 'bars');
      append(
        bars,
        barRow('First fund, ' + money(r.fund1), [
          { cls: 'seg-own', value: r.via1, label: 'Company A', always: true },
          { cls: 'seg-rest', value: r.rest1, label: 'Other companies' },
        ], scale, tip),
        barRow('Second fund, ' + money(r.fund2), [
          { cls: 'seg-own', value: r.via2, label: 'Company A', always: true },
          { cls: 'seg-rest', value: r.rest2, label: 'Other companies' },
        ], scale, tip),
        barRow('Your own shares', [{ cls: 'seg-own', value: r.direct, label: 'Company A', always: true }], scale, tip),
        barRow('All of it together', [{ cls: 'seg-own', value: r.total, label: 'Company A, every door', always: true }], scale, tip)
      );
      chart.appendChild(bars);

      var table = tableView('Company A exposure, in dollars', ['Holding', 'Size', 'In Company A', 'Company A, dollars'], [
        ['First fund', money(r.fund1), weight(weight1.get()), money(r.via1)],
        ['Second fund', money(r.fund2), weight(weight2.get()), money(r.via2)],
        ['Your own shares', money(r.direct), '100%', money(r.direct)],
        ['Total', money(r.holdings), pct(r.lookThroughPct, 1), money(r.total)],
      ]);

      showResult(result, [says, sum, figures, chart, table]);
      live.say(says.textContent);
    }

    update();
  }

  // =================================================================================
  // Chapter 6: fees
  // =================================================================================

  function niceStep(max, target) {
    var rough = max / target;
    var pow = Math.pow(10, Math.floor(Math.log10(rough)));
    var options = [1, 2, 2.5, 5, 10];
    for (var i = 0; i < options.length; i++) if (options[i] * pow >= rough) return options[i] * pow;
    return 10 * pow;
  }

  function feesNapkin(root, body, defaults) {
    var work = el('div', 'work');
    var controls = el('form', 'controls');
    controls.setAttribute('aria-label', 'Change the numbers in the fee calculator');
    controls.addEventListener('submit', function (e) { e.preventDefault(); });
    var result = el('div', 'result');
    var live = announcer();
    var fee = function (v) { return fixed(v, 2) + '%'; };

    var start = slider({ name: 'start', label: 'Starting amount', min: 10000, max: 1000000, step: 10000, value: defaults.start, format: money, onChange: update });
    var ret = slider({ name: 'ret', label: 'Return each year, before fees', min: 0, max: 10, step: 0.5, value: defaults.ret, format: function (v) { return pct(v, 1); }, onChange: update });
    var years = slider({ name: 'years', label: 'Years', min: 1, max: 40, step: 1, value: defaults.years, format: function (v) { return String(v); }, onChange: update });
    var feeA = slider({ name: 'feeA', label: 'First annual fee', min: 0, max: 2.5, step: 0.05, value: defaults.feeLow, format: fee, onChange: update });
    var feeB = slider({ name: 'feeB', label: 'Second annual fee', min: 0, max: 2.5, step: 0.05, value: defaults.feeHigh, format: fee, onChange: update });

    var state = stateBar(function () {
      start.set(defaults.start); ret.set(defaults.ret); years.set(defaults.years);
      feeA.set(defaults.feeLow); feeB.set(defaults.feeHigh);
      update();
    });

    append(controls, start.root, ret.root, years.root, feeA.root, feeB.root, state.root);
    append(work, controls, result);
    body.textContent = '';
    append(body, work, live.root);

    var chartHost = null;
    var lastData = null;

    function drawChart() {
      if (!chartHost || !lastData) return;
      var d = lastData;
      var old = chartHost.querySelector('svg');
      if (old) old.remove();
      var oldTip = chartHost.querySelector('.tip');
      if (oldTip) oldTip.remove();

      var W = Math.max(Math.floor(chartHost.clientWidth), 260);
      var H = Math.round(Math.min(330, Math.max(230, W * 0.56)));
      var pad = { top: 14, right: 18, bottom: 34, left: 54 };
      var plotW = W - pad.left - pad.right;
      var plotH = H - pad.top - pad.bottom;

      var maxValue = Math.max.apply(null, d.a.concat(d.b));
      var step = niceStep(maxValue, 5);
      var yMax = Math.ceil(maxValue / step) * step;
      var x = function (year) { return pad.left + (d.years === 0 ? 0 : (year / d.years) * plotW); };
      var y = function (value) { return pad.top + plotH - (value / yMax) * plotH; };

      var s = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', tabindex: '0' });
      s.setAttribute('aria-label', 'Line chart of both balances over ' + d.years + ' years. ' + d.summary + ' Use the left and right arrow keys to read each year.');

      // grid and y ticks
      for (var v = 0; v <= yMax + 1e-6; v += step) {
        s.appendChild(svg('line', { x1: pad.left, x2: W - pad.right, y1: y(v), y2: y(v), stroke: v === 0 ? 'var(--axis)' : 'var(--grid)', 'stroke-width': 1 }));
        var t = svg('text', { x: pad.left - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'tick' });
        t.textContent = moneyShort(v);
        s.appendChild(t);
      }
      // x ticks
      var xStep = d.years <= 6 ? 1 : d.years <= 12 ? 2 : d.years <= 25 ? 5 : 10;
      for (var yr = 0; yr <= d.years; yr += xStep) {
        var tx = svg('text', { x: x(yr), y: H - pad.bottom + 18, 'text-anchor': 'middle', class: 'tick' });
        tx.textContent = String(yr);
        s.appendChild(tx);
      }
      var axisTitle = svg('text', { x: W - pad.right, y: H - 2, 'text-anchor': 'end' });
      axisTitle.textContent = 'Years';
      s.appendChild(axisTitle);

      // the gap between the two lines, as a faint wash
      var points = function (series) { return series.map(function (val, i) { return x(i) + ',' + y(val); }); };
      s.appendChild(svg('polygon', { points: points(d.a).concat(points(d.b).reverse()).join(' '), fill: 'var(--viz-ink)', opacity: 0.07 }));

      var line = function (series, color) {
        s.appendChild(svg('path', { d: 'M' + points(series).join(' L'), fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
        s.appendChild(svg('circle', { cx: x(d.years), cy: y(series[d.years]), r: 5, fill: color, stroke: 'var(--paper)', 'stroke-width': 2 }));
      };
      line(d.b, 'var(--series-2)');
      line(d.a, 'var(--series-1)');

      // crosshair
      var cross = svg('g', { visibility: 'hidden' });
      var rule = svg('line', { y1: pad.top, y2: pad.top + plotH, stroke: 'var(--viz-ink-2)', 'stroke-width': 1 });
      var dotA = svg('circle', { r: 5, fill: 'var(--series-1)', stroke: 'var(--paper)', 'stroke-width': 2 });
      var dotB = svg('circle', { r: 5, fill: 'var(--series-2)', stroke: 'var(--paper)', 'stroke-width': 2 });
      append(cross, rule, dotB, dotA);
      s.appendChild(cross);

      var tip = tooltip(chartHost);
      var current = d.years;

      function tipContent(year) {
        var box = document.createDocumentFragment();
        box.appendChild(el('span', 'tip-head', year === 0 ? 'At the start' : 'After ' + year + (year === 1 ? ' year' : ' years')));
        var rowFor = function (color, value, label) {
          var row = el('span', 'tip-row');
          var key = el('span', 'tip-key');
          key.style.background = color;
          append(row, key, el('b', null, money(value)), document.createTextNode(' ' + label));
          return row;
        };
        box.appendChild(rowFor('var(--series-1)', d.a[year], d.labelA));
        box.appendChild(rowFor('var(--series-2)', d.b[year], d.labelB));
        var gap = el('span', 'tip-row');
        append(gap, el('span', 'tip-key'), el('b', null, money(Math.abs(d.a[year] - d.b[year]))), document.createTextNode(' apart'));
        box.appendChild(gap);
        return box;
      }

      function showYear(year) {
        current = Math.min(Math.max(year, 0), d.years);
        var cx = x(current);
        rule.setAttribute('x1', cx);
        rule.setAttribute('x2', cx);
        dotA.setAttribute('cx', cx);
        dotA.setAttribute('cy', y(d.a[current]));
        dotB.setAttribute('cx', cx);
        dotB.setAttribute('cy', y(d.b[current]));
        cross.setAttribute('visibility', 'visible');
        var svgBox = s.getBoundingClientRect();
        var hostBox = chartHost.getBoundingClientRect();
        var ratio = svgBox.width / W;
        tip.show(tipContent(current), svgBox.left - hostBox.left + cx * ratio, svgBox.top - hostBox.top + Math.min(y(d.a[current]), y(d.b[current])) * ratio);
      }
      function hide() {
        cross.setAttribute('visibility', 'hidden');
        tip.hide();
      }

      s.addEventListener('pointermove', function (event) {
        var box = s.getBoundingClientRect();
        var px = ((event.clientX - box.left) / box.width) * W;
        showYear(Math.round(((px - pad.left) / plotW) * d.years));
      });
      s.addEventListener('pointerleave', function () { if (document.activeElement !== s) hide(); });
      s.addEventListener('focus', function () { showYear(current); });
      s.addEventListener('blur', hide);
      s.addEventListener('keydown', function (event) {
        var to = null;
        if (event.key === 'ArrowLeft') to = current - 1;
        else if (event.key === 'ArrowRight') to = current + 1;
        else if (event.key === 'Home') to = 0;
        else if (event.key === 'End') to = d.years;
        if (to === null) return;
        event.preventDefault();
        showYear(to);
      });

      chartHost.insertBefore(s, chartHost.querySelector('.legend'));
    }

    function update() {
      var r = M.fees({ start: start.get(), returnPct: ret.get(), years: years.get(), feeAPct: feeA.get(), feeBPct: feeB.get() });
      var isBook = start.get() === defaults.start && ret.get() === defaults.ret && years.get() === defaults.years && feeA.get() === defaults.feeLow && feeB.get() === defaults.feeHigh;
      state.update(isBook);

      var labelA = 'with the ' + fee(feeA.get()) + ' fee';
      var labelB = 'with the ' + fee(feeB.get()) + ' fee';
      var n = r.years + (r.years === 1 ? ' year' : ' years');
      var says;
      if (r.cheaper === null) {
        says = sentence('says', ['Both fees are ' + fee(feeA.get()) + ', so both portfolios end at ', [money(r.endA)], '. There is no gap.']);
      } else {
        var dear = r.cheaper === 'a' ? feeB.get() : feeA.get();
        var cheap = r.cheaper === 'a' ? feeA.get() : feeB.get();
        says = sentence('says', ['After ' + n + ', the ', [fee(dear) + ' fee'], ' leaves ', [money(r.gap) + ' less'], ' than the ' + fee(cheap) + ' fee: ' + money(Math.min(r.endA, r.endB)) + ' against ' + money(Math.max(r.endA, r.endB)) + '.']);
      }
      says.setAttribute('data-out', 'says');

      var figures = el('div', 'figures');
      append(
        figures,
        figure('The gap after ' + n, money(r.gap), r.cheaper === null ? 'the fees are equal' : 'the costlier one ends ' + pct(r.shortfallPct, 1) + ' smaller', true),
        figure('Ends at, ' + labelA, money(r.endA)),
        figure('Ends at, ' + labelB, money(r.endB))
      );
      figures.children[0].querySelector('.figure-value').setAttribute('data-out', 'gap');
      figures.children[1].querySelector('.figure-value').setAttribute('data-out', 'end-a');
      figures.children[2].querySelector('.figure-value').setAttribute('data-out', 'end-b');

      var chart = el('div', 'chart');
      chart.appendChild(el('p', 'chart-title', 'Both balances, year by year'));
      var legend = el('ul', 'legend');
      var itemA = el('li');
      var keyA = el('span', 'swatch swatch-line');
      keyA.style.background = 'var(--series-1)';
      append(itemA, keyA, document.createTextNode(fee(feeA.get()) + ' fee, ends at '), el('b', null, money(r.endA)));
      var itemB = el('li');
      var keyB = el('span', 'swatch swatch-line');
      keyB.style.background = 'var(--series-2)';
      append(itemB, keyB, document.createTextNode(fee(feeB.get()) + ' fee, ends at '), el('b', null, money(r.endB)));
      append(legend, itemA, itemB);
      chart.appendChild(legend);

      var rows = [];
      for (var i = 0; i <= r.years; i++) rows.push([i === 0 ? 'Start' : 'Year ' + i, money(r.a[i]), money(r.b[i]), money(Math.abs(r.a[i] - r.b[i]))]);
      var table = tableView('Balance at the end of each year', ['When', fee(feeA.get()) + ' fee', fee(feeB.get()) + ' fee', 'Gap'], rows);

      showResult(result, [says, figures, chart, table]);

      chartHost = chart;
      lastData = { years: r.years, a: r.a, b: r.b, labelA: labelA, labelB: labelB, summary: says.textContent };
      drawChart();
      live.say(says.textContent);
    }

    // Redraw at the new width when the napkin is resized. (The napkin body is observed,
    // not the result column, because on narrow screens that column has no box of its own.)
    if (typeof ResizeObserver !== 'undefined') {
      var lastWidth = 0;
      var frame = null;
      new ResizeObserver(function () {
        if (!chartHost) return;
        var w = Math.floor(chartHost.clientWidth);
        if (w === lastWidth) return;
        lastWidth = w;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(drawChart);
      }).observe(body);
    }

    update();
  }

  // --- mount -----------------------------------------------------------------------

  var builders = { borrowing: borrowingNapkin, 'look-through': lookThroughNapkin, fees: feesNapkin };

  slice.call(document.querySelectorAll('[data-napkin]')).forEach(function (root) {
    var build = builders[root.getAttribute('data-napkin')];
    var body = root.querySelector('[data-napkin-body]');
    if (!build || !body) return;
    var defaults;
    try {
      defaults = JSON.parse(root.getAttribute('data-defaults'));
    } catch (e) {
      return; // leave the written-out example in place
    }
    build(root, body, defaults);
    root.setAttribute('data-ready', 'true');
  });
})();
