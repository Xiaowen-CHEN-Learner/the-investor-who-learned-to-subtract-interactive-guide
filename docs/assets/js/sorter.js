/*
 * Could this change a decision?
 *
 * The page arrives with all ten items and the book's verdict on each. This script
 * turns that list into a one-at-a-time exercise: read the item, choose, then see
 * what John does with it in the book. The items and verdicts are read from the
 * HTML, so content/exercises.mjs stays the single place they are written.
 */
(function () {
  'use strict';

  var slice = Array.prototype.slice;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  slice.call(document.querySelectorAll('[data-sorter]')).forEach(function (root) {
    var body = root.querySelector('[data-sorter-body]');
    var list = body.querySelector('.sorter-list');
    if (!list) return;

    var choices = {
      review: root.getAttribute('data-choice-review'),
      note: root.getAttribute('data-choice-note'),
    };
    var items = slice.call(list.children).map(function (li) {
      return {
        answer: li.getAttribute('data-answer'),
        text: li.querySelector('.sorter-text'),
        verdict: li.querySelector('.sorter-verdict'),
      };
    });
    var headingTag = root.querySelector('.napkin-title').tagName === 'H2' ? 'h3' : 'h4';

    var index = 0;
    var picks = [];

    var quiz = el('div', 'quiz');
    quiz.setAttribute('data-quiz', '');

    function progressBar() {
      var bar = el('div', 'quiz-bar');
      bar.setAttribute('aria-hidden', 'true');
      items.forEach(function (_, i) {
        bar.appendChild(el('i', i < index ? 'done' : i === index ? 'now' : ''));
      });
      return bar;
    }

    function showItem() {
      var item = items[index];
      quiz.textContent = '';
      quiz.appendChild(el('p', 'quiz-progress', 'Item ' + (index + 1) + ' of ' + items.length));
      quiz.appendChild(progressBar());

      var text = el('p', 'quiz-item', item.text.textContent);
      text.tabIndex = -1;
      quiz.appendChild(text);

      var group = el('div', 'quiz-choices');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', 'Your call');
      var feedback = el('div', 'quiz-feedback');
      feedback.tabIndex = -1;
      feedback.hidden = true;

      ['review', 'note'].forEach(function (key) {
        var button = el('button', 'quiz-choice', choices[key]);
        button.type = 'button';
        button.setAttribute('data-choice', key);
        button.addEventListener('click', function () {
          picks[index] = key;
          slice.call(group.children).forEach(function (b) {
            b.disabled = true;
            var k = b.getAttribute('data-choice');
            if (k === key) b.classList.add('is-picked');
            if (k === item.answer) {
              b.classList.add('is-book');
              b.appendChild(el('span', 'vh', ' (the book’s answer)'));
            }
            if (k === key) b.appendChild(el('span', 'vh', ' (your choice)'));
          });

          feedback.hidden = false;
          feedback.appendChild(el('p', 'quiz-call', key === item.answer ? 'You and the book agree.' : 'The book goes the other way.'));
          var verdict = item.verdict.cloneNode(true);
          verdict.className = 'quiz-verdict';
          feedback.appendChild(verdict);

          var last = index === items.length - 1;
          var next = el('button', 'button quiz-next', last ? 'See how you did' : 'Next item');
          next.type = 'button';
          next.addEventListener('click', function () {
            index += 1;
            if (index < items.length) {
              showItem();
              quiz.querySelector('.quiz-item').focus();
            } else {
              showEnd();
            }
          });
          feedback.appendChild(next);
          feedback.focus({ preventScroll: true });
        });
        group.appendChild(button);
      });

      quiz.appendChild(group);
      quiz.appendChild(feedback);
    }

    function showEnd() {
      var agreed = picks.filter(function (p, i) { return p === items[i].answer; }).length;
      quiz.textContent = '';
      var end = el('div', 'quiz-end');
      var title = el(headingTag, null, 'You matched the book on ' + agreed + ' of ' + items.length + '.');
      title.tabIndex = -1;
      end.appendChild(title);
      end.appendChild(el('p', null,
        agreed === items.length
          ? 'Every call matched the book’s. The harder part, as chapter 9 shows, is keeping the test in mind when the item is about your own money.'
          : 'Where you differed, ask what the item says about the business itself. A new fact about its cash, debts, costs or results earns a review. A price, an opinion or a mood does not.'));

      var actions = el('div', 'quiz-actions');
      var again = el('button', 'button', 'Try again');
      again.type = 'button';
      again.addEventListener('click', function () {
        index = 0;
        picks = [];
        showItem();
        quiz.querySelector('.quiz-item').focus();
      });
      var all = el('button', 'button button-quiet', 'Show all ten with the book’s answers');
      all.type = 'button';
      all.addEventListener('click', function () {
        quiz.hidden = true;
        list.hidden = false;
        back.hidden = false;
        list.tabIndex = -1;
        list.focus({ preventScroll: true });
      });
      actions.appendChild(again);
      actions.appendChild(all);
      end.appendChild(actions);
      quiz.appendChild(end);
      title.focus({ preventScroll: true });
    }

    // A way back from the full list to the exercise.
    var back = el('button', 'button button-quiet quiz-back', 'Back to the exercise');
    back.type = 'button';
    back.hidden = true;
    back.addEventListener('click', function () {
      list.hidden = true;
      back.hidden = true;
      quiz.hidden = false;
      index = 0;
      picks = [];
      showItem();
      quiz.querySelector('.quiz-item').focus();
    });

    list.hidden = true;
    body.insertBefore(quiz, list);
    body.appendChild(back);
    showItem();
  });
})();
