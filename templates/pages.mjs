// The smaller pages: try the numbers, workbook, notes and sources, who's who, about.

import { book, cast, about } from '../content/book.mjs';
import { chapters } from '../content/chapters.mjs';
import { napkins, sorter } from '../content/exercises.mjs';
import { workbook, worksheets, fiveQuestions, principles, sources } from '../content/workbook.mjs';
import { napkin, signalSorter, exerciseScripts } from './exercises.mjs';
import {
  attr, text, inline, paras, chapterById, resolveChapter, chapterHref, chapterName, chapterFull, chapterInSentence, pagesLong, pagesCap, pagesShort, sentenceList,
} from './helpers.mjs';

// --- Try the numbers --------------------------------------------------------------------

export function tryPage(ctx) {
  const entries = [
    { id: 'borrowing', label: napkins.borrowing.title, chapter: napkins.borrowing.chapter },
    { id: 'look-through', label: napkins['look-through'].title, chapter: napkins['look-through'].chapter },
    { id: 'fees', label: napkins.fees.title, chapter: napkins.fees.chapter },
    { id: 'signal', label: sorter.title, chapter: sorter.chapter },
  ];
  const jump = entries
    .map((e) => `<li><a href="#${attr(e.id)}"><span class="jump-name">${text(e.label)}</span><span class="jump-ch">${chapterName(chapterById(e.chapter))}</span></a></li>`)
    .join('');
  const main = `<div class="try-page">
  <header class="page-head">
    <div class="wrap">
      <h1>Try the numbers</h1>
      <p class="page-lede">The book teaches with small worked examples, the first of them done on a café napkin. Here are three with the assumptions left adjustable, and one exercise in sorting signal from noise.</p>
      <p class="page-how">What you can learn here: each example starts on the book's own figures, so you can check them, then lets you move one number at a time and watch what follows. Results for other inputs are simple extensions of the book's arithmetic.</p>
      <ul class="jump">${jump}</ul>
    </div>
  </header>
  <div class="wrap try-list">
    ${napkin(ctx, 'borrowing', { heading: 'h2', showSource: true })}
    ${napkin(ctx, 'look-through', { heading: 'h2', showSource: true })}
    ${napkin(ctx, 'fees', { heading: 'h2', showSource: true })}
    ${signalSorter(ctx, { heading: 'h2', showSource: true })}
  </div>
</div>`;
  return {
    title: 'Try the numbers',
    description: "Three worked examples from The Investor Who Learned to Subtract with adjustable assumptions (borrowing, hidden concentration and fees) and a signal-or-noise exercise.",
    main,
    scripts: exerciseScripts(['borrowing', 'look-through', 'fees', 'signal']),
    bodyClass: 'page-try',
  };
}

// --- Workbook -------------------------------------------------------------------------------

export function workbookPage(ctx) {
  const chLink = (id) => {
    const c = chapterById(id);
    return `<a href="${attr(chapterHref(ctx, c))}">${text(chapterInSentence(c))}</a>`;
  };
  const sheets = worksheets
    .map((w) => {
      const explicit = w.explicit.length
        ? `<ul class="ws-explicit">${w.explicit
            .map((e) => `<li>${inline(ctx, e.text)} <a class="ref" href="${attr(chapterHref(ctx, chapterById(e.to)))}">${chapterName(chapterById(e.to))}</a></li>`)
            .join('')}</ul>`
        : '';
      return `<section class="row worksheet" id="worksheet-${attr(w.id.toLowerCase())}" aria-labelledby="ws-${attr(w.id)}-h">
        <div class="row-main">
          <h3 id="ws-${attr(w.id)}-h"><span class="ws-letter">Worksheet ${w.id}</span> ${text(w.title)}</h3>
          <p>${inline(ctx, w.asks)}</p>
          ${explicit}
        </div>
        <aside class="row-margin">
          <p class="ref">${pagesCap(w.pages)}</p>
          <p class="ref">Grows out of ${sentenceList(w.from.map(chLink))}.</p>
        </aside>
      </section>`;
    })
    .join('\n');

  const questions = fiveQuestions.questions
    .map((q) => {
      const c = resolveChapter(q.chapter);
      return `<li><span class="q-text">${inline(ctx, q.text)}</span> <a class="ref" href="${attr(chapterHref(ctx, c))}">${chapterName(c)}: ${text(c.title)}</a></li>`;
    })
    .join('\n');

  const prin = principles.items
    .map((p) => {
      const c = chapters.find((x) => x.number === p.n);
      return `<li id="principle-${p.n}"><p>${inline(ctx, p.text)}</p><p class="ref"><a href="${attr(chapterHref(ctx, c))}">${chapterName(c)}: ${text(c.title)}</a>, workbook page ${p.page}</p></li>`;
    })
    .join('\n');

  const main = `<div class="workbook-page">
  <header class="page-head">
    <div class="wrap">
      <h1>The Reader Workbook</h1>
      <p class="page-lede">${text(workbook.title)}, ${pagesLong(workbook.pages)} of the book. This page says briefly what each part is for and ties it back to the chapter it comes from. To fill in a worksheet, or to read a principle in full, use the book.</p>
    </div>
  </header>
  <div class="wrap rows">
    <section class="row">
      <div class="row-main prose">
        ${paras(ctx, workbook.intro)}
      </div>
      <aside class="row-margin"><p class="ref">Page 93</p></aside>
    </section>

    <h2 class="rows-title" id="worksheets">Seven worksheets</h2>
    ${sheets}

    <section class="row" id="five-questions" aria-labelledby="fq-h">
      <div class="row-main">
        <h2 id="fq-h">The five mistakes, as questions</h2>
        <p>${inline(ctx, fiveQuestions.intro)}</p>
        <ol class="questions">${questions}</ol>
        <p>${inline(ctx, fiveQuestions.outro)}</p>
      </div>
      <aside class="row-margin"><p class="ref">${pagesCap(fiveQuestions.pages)}</p></aside>
    </section>

    <section class="row" id="principles" aria-labelledby="pr-h">
      <div class="row-main">
        <h2 id="pr-h">Twelve principles John kept</h2>
        <p>${inline(ctx, principles.intro)}</p>
        <ol class="principles">${prin}</ol>
      </div>
      <aside class="row-margin"><p class="ref">${pagesCap(principles.pages)}</p></aside>
    </section>
  </div>
</div>`;
  return {
    title: 'The Reader Workbook',
    description: 'What the seven worksheets, five warning questions and twelve principles in the Reader Workbook ask of you, and which chapter each one grows from.',
    main,
    scripts: [],
    bodyClass: 'page-workbook',
  };
}

// --- Notes and sources -----------------------------------------------------------------------

export function sourcesPage(ctx) {
  const notes = sources.notes
    .map((n) => {
      const used = sentenceList(
        n.usedIn.map((id) => {
          const c = chapterById(id);
          return `<a href="${attr(chapterHref(ctx, c))}">${text(chapterInSentence(c))}</a>`;
        }),
      );
      const links = n.links.map((l) => `<li><a href="${attr(l.url)}" rel="noopener external">${text(l.label)}</a></li>`).join('');
      const linkNote = n.linkNote ? `<p class="link-note">${inline(ctx, n.linkNote)}</p>` : '';
      return `<section class="row note" id="note-${n.n}" aria-labelledby="note-${n.n}-h">
        <div class="row-main">
          <h2 id="note-${n.n}-h"><span class="note-num">Note ${n.n}</span></h2>
          <p class="note-cites">${inline(ctx, n.cites)}</p>
          <p>${inline(ctx, n.supports)}</p>
          <ul class="note-links">${links}</ul>
          ${linkNote}
        </div>
        <aside class="row-margin">
          <p class="ref">Register, page ${n.page}</p>
          <p class="ref">Used in ${used}.</p>
        </aside>
      </section>`;
    })
    .join('\n');
  const main = `<div class="sources-page">
  <header class="page-head">
    <div class="wrap">
      <h1>Notes and sources</h1>
      <p class="page-lede">The book's Notes and Source Register, ${pagesLong(sources.pages)}: what each of its eight notes supports and where in the story it is used.</p>
    </div>
  </header>
  <div class="wrap rows">
    <section class="row">
      <div class="row-main prose">
        ${paras(ctx, sources.intro)}
        <p class="link-check">${inline(ctx, sources.linkCheck)}</p>
      </div>
      <aside class="row-margin"><p class="ref">Page 103</p></aside>
    </section>
    ${notes}
  </div>
</div>`;
  return {
    title: 'Notes and sources',
    description: 'The eight sources cited in The Investor Who Learned to Subtract: what each supports and where the story uses it.',
    main,
    scripts: [],
    bodyClass: 'page-sources',
  };
}

// --- Who's who ------------------------------------------------------------------------------

export function whosWhoPage(ctx) {
  const person = (p) => `<li class="who-item">
      <h3>${text(p.name)}</h3>
      <p class="who-role">${text(p.role)}</p>
      <p>${inline(ctx, p.text)}</p>
    </li>`;
  const company = (c) => `<li class="who-item">
      <h3>${text(c.name)}</h3>
      <p>${inline(ctx, c.text)}</p>
      ${c.thread ? `<p class="ref"><a href="${ctx.root}threads.html#${attr(c.thread)}">Follow ${text(c.name)} through the book</a></p>` : ''}
    </li>`;
  const plain = (x) => `<li class="who-item"><h3>${text(x.name)}</h3><p>${inline(ctx, x.text)}</p></li>`;
  const main = `<div class="who-page">
  <header class="page-head">
    <div class="wrap">
      <h1>Who's who</h1>
      <p class="page-lede">${inline(ctx, cast.intro)}</p>
    </div>
  </header>
  <div class="wrap who-sections">
    <section aria-labelledby="who-people"><h2 id="who-people">People</h2><ul class="who-list">${cast.people.map(person).join('\n')}</ul></section>
    <section aria-labelledby="who-companies"><h2 id="who-companies">Companies, all invented</h2><ul class="who-list">${cast.companies.map(company).join('\n')}</ul></section>
    <section aria-labelledby="who-places"><h2 id="who-places">Places</h2><ul class="who-list">${cast.places.map(plain).join('\n')}</ul></section>
    <section aria-labelledby="who-real"><h2 id="who-real">Real people the book credits</h2><ul class="who-list">${cast.influences.map(plain).join('\n')}</ul></section>
  </div>
</div>`;
  return {
    title: "Who's who",
    description: 'The people, invented companies and places in The Investor Who Learned to Subtract, and the real figures the book credits.',
    main,
    scripts: [],
    bodyClass: 'page-who',
  };
}

// --- About ----------------------------------------------------------------------------------

export function aboutPage(ctx) {
  const block = (id, title, list) => `<section class="row" aria-labelledby="${id}">
      <div class="row-main prose">
        <h2 id="${id}">${text(title)}</h2>
        ${paras(ctx, list)}
      </div>
    </section>`;
  const main = `<div class="about-page">
  <header class="page-head">
    <div class="wrap">
      <h1>About this guide</h1>
      <p class="page-lede">What this site is, how to use it, and where its reading of the book goes beyond what the book states.</p>
    </div>
  </header>
  <div class="wrap rows">
    ${block('about-what', 'What it is', about.what)}
    ${block('about-how', 'How to use it', about.howToUse)}
    ${block('about-refs', 'Page references', [...about.references, book.pageNote])}
    ${block('about-limits', "Where the guide adds its own reading", about.limits)}
    ${block('about-disclaimer', 'Not advice', about.disclaimer)}
    ${block('about-rights', 'Rights', about.rights)}
  </div>
</div>`;
  return {
    title: 'About this guide',
    description: 'What this reader\'s guide to The Investor Who Learned to Subtract is, how to use it, and its limits.',
    main,
    scripts: [],
    bodyClass: 'page-about',
  };
}
