// The interactive exercises as HTML shells. Each shell is complete and readable
// without JavaScript (it shows the book's worked numbers); the scripts in
// docs/assets/js then replace the worked example with live controls.

import { napkins, sorter } from '../content/exercises.mjs';
import { attr, text, smart, inline, chapterById, chapterHref, chapterName, pagesLong, pagesShort, dataJson } from './helpers.mjs';

/**
 * @param ctx
 * @param id       'borrowing' | 'look-through' | 'fees'
 * @param opts     { heading: 'h2' | 'h3', showSource: boolean, idPrefix?: string }
 */
export function napkin(ctx, id, opts = {}) {
  const n = napkins[id];
  if (!n) throw new Error(`Unknown napkin: ${id}`);
  const h = opts.heading ?? 'h2';
  const sub = h === 'h2' ? 'h3' : 'h4';
  const ch = chapterById(n.chapter);
  const source = opts.showSource
    ? `<p class="napkin-source">From <a href="${attr(chapterHref(ctx, ch))}">${chapterName(ch)}: ${text(ch.title)}</a>, ${pagesLong(n.pages)}</p>`
    : `<p class="napkin-source">${chapterName(ch)}, ${pagesLong(n.pages)}</p>`;
  const lender = n.lenderTitle
    ? ` data-lender-title="${attr(smart(n.lenderTitle))}" data-lender-text="${attr(smart(n.lenderText))}"`
    : '';
  const method = n.method ? `<p class="napkin-method">${inline(ctx, n.method)}</p>` : '';
  return `<section class="napkin" id="${attr(id)}" data-napkin="${attr(id)}" data-defaults="${dataJson(n.defaults)}"${lender} aria-labelledby="${attr(id)}-title">
  <header class="napkin-head">
    ${source}
    <${h} id="${attr(id)}-title" class="napkin-title">${text(n.title)}</${h}>
    <p class="napkin-lead">${inline(ctx, n.lead)}</p>
  </header>
  <div class="napkin-body" data-napkin-body>
    <p class="napkin-fallback">${inline(ctx, n.fallback)}</p>
    <p class="napkin-nojs">Turn on JavaScript to change the numbers.</p>
  </div>
  <div class="napkin-notes">
    <p class="napkin-learn">${inline(ctx, n.learn)}</p>
    ${method}
    <${sub} class="napkin-try-title">Things to try</${sub}>
    <ol class="napkin-try">
      ${n.notice.map((t) => `<li>${inline(ctx, t)}</li>`).join('\n      ')}
    </ol>
    <p class="napkin-fine">A hypothetical for learning. Not advice, and not a forecast.</p>
  </div>
</section>`;
}

export function signalSorter(ctx, opts = {}) {
  const h = opts.heading ?? 'h2';
  const ch = chapterById(sorter.chapter);
  const source = opts.showSource
    ? `<p class="napkin-source">From <a href="${attr(chapterHref(ctx, ch))}">${chapterName(ch)}: ${text(ch.title)}</a>, with scenes from chapters 3, 7 and 10</p>`
    : `<p class="napkin-source">${chapterName(ch)}, ${pagesLong(sorter.pages)}, with scenes from chapters 3, 7 and 10</p>`;
  const items = sorter.items
    .map((it) => {
      const c = chapterById(it.chapter);
      const label = sorter.choices[it.answer];
      return `<li class="sorter-item" data-answer="${attr(it.answer)}" data-id="${attr(it.id)}">
        <p class="sorter-text">${inline(ctx, it.text)}</p>
        <p class="sorter-verdict"><strong class="sorter-answer">${text(label)}.</strong> ${inline(ctx, it.verdict)} <a class="ref" href="${attr(chapterHref(ctx, c))}">${chapterName(c)}, ${pagesShort(it.pages)}</a></p>
      </li>`;
    })
    .join('\n');
  return `<section class="napkin sorter" id="signal" data-sorter data-choice-review="${attr(sorter.choices.review)}" data-choice-note="${attr(sorter.choices.note)}" aria-labelledby="signal-title">
  <header class="napkin-head">
    ${source}
    <${h} id="signal-title" class="napkin-title">${text(sorter.title)}</${h}>
    <p class="napkin-lead">${inline(ctx, sorter.lead)}</p>
  </header>
  <div class="napkin-body" data-sorter-body>
    <ol class="sorter-list">
${items}
    </ol>
  </div>
  <div class="napkin-notes">
    <p class="napkin-learn">${inline(ctx, sorter.learn)}</p>
  </div>
</section>`;
}

export function exercise(ctx, lab, opts) {
  return lab === 'signal' ? signalSorter(ctx, opts) : napkin(ctx, lab, opts);
}

/** Scripts a page needs for the exercise it embeds. */
export function exerciseScripts(labs) {
  const out = new Set();
  for (const lab of labs) {
    if (lab === 'signal') out.add('assets/js/sorter.js');
    else {
      out.add('assets/js/napkin-math.js');
      out.add('assets/js/napkins.js');
    }
  }
  return [...out];
}
