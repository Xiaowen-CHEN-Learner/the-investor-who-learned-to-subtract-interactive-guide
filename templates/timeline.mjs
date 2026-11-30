// The timeline page: every dated moment in story order. Readable as a plain list;
// docs/assets/js/timeline.js adds the people filter and the "trace" control.

import { moments, periods, people } from '../content/moments.mjs';
import { attr, text, inline, chapterById, chapterHref, chapterInSentence, pagesLong } from './helpers.mjs';

const byId = new Map(moments.map((m) => [m.id, m]));

/** Flashbacks say where they are told, since that is far from when they happen. */
function refLabel(m, c) {
  const name = chapterInSentence(c);
  return m.period === 'before' ? `Told in ${name}` : name.charAt(0).toUpperCase() + name.slice(1);
}

export function timelinePage(ctx) {
  const dated = moments.filter((m) => m.period);
  const ledBy = new Map(dated.map((m) => [m.id, []]));
  for (const m of dated) for (const to of m.leadsTo) ledBy.get(to)?.push(m.id);

  const momentHtml = (m) => {
    const c = chapterById(m.chapter);
    const leads = m.leadsTo.length
      ? `<p class="moment-leads"><span class="leads-label">Led to</span> ${m.leadsTo
          .map((id) => `<a href="#m-${attr(id)}">${text(byId.get(id).title)}</a>`)
          .join('<span class="leads-sep">, </span>')}</p>`
      : '';
    const who = m.people.length
      ? `<span class="moment-who">${m.people.map((p) => text(people.find((x) => x.id === p).name)).join(', ')}</span>`
      : '';
    const placed = m.placed ? '<span class="moment-placed">The book does not date this exactly. Its place in the order is this guide\'s reading.</span>' : '';
    const canTrace = m.leadsTo.length > 0 || ledBy.get(m.id).length > 0;
    return `<li class="moment" id="m-${attr(m.id)}" data-moment="${attr(m.id)}" data-people="${attr(m.people.join(' '))}" data-leads="${attr(m.leadsTo.join(' '))}" tabindex="-1">
      <p class="moment-meta"><span class="moment-when">${text(m.when)}</span>${who}</p>
      <h3>${text(m.title)}</h3>
      <p class="moment-text">${inline(ctx, m.text)}</p>
      ${placed}
      <p class="ref"><a href="${attr(chapterHref(ctx, c))}">${refLabel(m, c)}</a>, ${pagesLong(m.pages)}</p>
      ${leads}
      ${canTrace ? `<button type="button" class="trace-button" data-trace="${attr(m.id)}" aria-pressed="false" hidden><span data-trace-label>Trace causes and consequences</span><span class="vh">: ${text(m.title)}</span></button>` : ''}
    </li>`;
  };

  const periodHtml = periods
    .map((p) => {
      const list = dated.filter((m) => m.period === p.id);
      return `<section class="period" id="period-${attr(p.id)}" aria-labelledby="period-${attr(p.id)}-h">
        <div class="period-head">
          <h2 id="period-${attr(p.id)}-h">${text(p.title)}</h2>
          <p>${inline(ctx, p.note)}</p>
        </div>
        <ol class="moments">
          ${list.map(momentHtml).join('\n')}
        </ol>
      </section>`;
    })
    .join('\n');

  const filterButtons = [{ id: 'all', name: 'Everyone' }, ...people.filter((p) => p.id !== 'john')]
    .map((p, i) => `<button type="button" class="filter-button" data-filter="${attr(p.id)}" aria-pressed="${i === 0 ? 'true' : 'false'}">${text(p.name)}</button>`)
    .join('');

  const main = `<div class="timeline-page">
  <header class="page-head">
    <div class="wrap">
      <h1>The story in order</h1>
      <p class="page-lede">Three years of story, plus the five years of Mary's past that explain her. ${dated.length} moments, each with the chapter and page where the book tells it.</p>
      <p class="page-how">What you can learn here: the book tells some things out of order, and its biggest consequences arrive many chapters after their causes. Choose any moment and trace it to see what led to it and what it set off. The links between moments are this guide's reading of the book's own cause and effect.</p>
    </div>
  </header>
  <div class="wrap">
    <div class="timeline-controls" data-timeline-controls hidden>
      <div class="filter" role="group" aria-label="Show moments involving">
        <span class="filter-label">Show<span class="filter-label-more"> moments involving</span></span>
        ${filterButtons}
      </div>
      <div class="trace-status" data-trace-status role="status" aria-live="polite"></div>
    </div>
    <div class="timeline" data-timeline>
      ${periodHtml}
    </div>
    <p class="timeline-note">The book gives very few calendar dates. The order here follows its own time cues, such as "two weeks later", "by November" and "eighteen months after". Where a moment's position is a judgment call, it says so.</p>
  </div>
</div>`;

  return {
    title: 'The story in order',
    description: 'A timeline of The Investor Who Learned to Subtract: every moment in story order, with a way to trace what caused each one and what it led to.',
    main,
    scripts: ['assets/js/timeline.js'],
    bodyClass: 'page-timeline',
  };
}
