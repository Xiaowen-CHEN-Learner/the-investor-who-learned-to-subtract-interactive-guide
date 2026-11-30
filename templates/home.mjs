// The home page: what the book is, the five removals at a glance, and the
// linked table of contents.

import { book, parts, home } from '../content/book.mjs';
import { chapters } from '../content/chapters.mjs';
import { workbook, sources } from '../content/workbook.mjs';
import { attr, text, inline, paras, chapterHref, chapterById, resolveChapter, pagesShort, sentenceList } from './helpers.mjs';

function ledger(ctx) {
  const rows = home.ledger
    .map((r, i) => {
      const c = resolveChapter(r.chapter);
      return `<li class="ledger-row" style="--i:${i}">
        <span class="ledger-sign ledger-minus" aria-hidden="true">−</span>
        <span class="ledger-removed"><span class="vh">Removed: </span><del>${text(r.removed)}</del></span>
        <span class="ledger-gained">${text(r.gained)}</span>
        <a class="ledger-link" href="${attr(chapterHref(ctx, c))}">Chapter ${c.number}<span class="vh">: ${text(c.title)}</span></a>
      </li>`;
    })
    .join('\n');
  const plus = home.ledgerPlus;
  const plusLinks = plus.chapters
    .map((n) => {
      const c = resolveChapter(n);
      return `<a href="${attr(chapterHref(ctx, c))}">Chapter ${c.number}<span class="vh">: ${text(c.title)}</span></a>`;
    });
  return `<section class="ledger" aria-labelledby="ledger-h" data-ledger>
    <h2 id="ledger-h">${text(home.ledgerTitle)}</h2>
    <ol class="ledger-rows">
      ${rows}
      <li class="ledger-row ledger-row-plus" style="--i:${home.ledger.length}">
        <span class="ledger-sign ledger-plus" aria-hidden="true">+</span>
        <span class="ledger-removed ledger-kept"><span class="vh">Put back: </span>${text(plus.kept)}</span>
        <span class="ledger-gained">${text(plus.text)}</span>
        <span class="ledger-link ledger-link-pair">${plusLinks.join('<span class="ledger-and"> and </span>')}</span>
      </li>
    </ol>
    <p class="ledger-caption">${text("The five names are the book's own, from the chapter subtitles of Part Two.")}</p>
  </section>`;
}

function contents(ctx) {
  const row = (c) => {
    const num = c.number
      ? `<span class="toc-num">${c.number}</span>`
      : '<span class="toc-num toc-num-blank" aria-hidden="true"></span>';
    const mistake = c.mistake
      ? `<span class="toc-mistake"><span class="minus" aria-hidden="true">−</span> Mistake ${text(c.mistake.ordinal)}: ${text(c.mistake.name)}</span>`
      : '';
    const label = c.number ? '' : `<span class="toc-kind">${text(c.label)}</span> `;
    return `<li class="toc-row">
      ${num}
      <div class="toc-body">
        <a class="toc-title" href="${attr(chapterHref(ctx, c))}">${label}${text(c.title)}</a>
        ${mistake}
        <span class="toc-gist">${inline(ctx, c.gist)}</span>
      </div>
      <span class="toc-pages">${pagesShort(c.pages)}</span>
    </li>`;
  };
  const intro = chapterById('introduction');
  const epilogue = chapterById('epilogue');
  const partBlocks = parts
    .map((p) => {
      const list = chapters.filter((c) => c.part === p.id);
      return `<section class="toc-part" id="part-${attr(p.id)}" aria-labelledby="part-${attr(p.id)}-h">
        <div class="toc-part-head">
          <h3 id="part-${attr(p.id)}-h"><span class="toc-part-label">${text(p.label)}</span> ${text(p.title)}</h3>
          <p>${inline(ctx, p.summary)}</p>
        </div>
        <ol class="toc-list">${list.map(row).join('\n')}</ol>
      </section>`;
    })
    .join('\n');
  return `<section class="toc" id="contents" aria-labelledby="contents-h">
    <div class="wrap">
      <h2 id="contents-h">Contents</h2>
      <p class="toc-intro">The book has an introduction, twelve chapters in three parts, an epilogue, a workbook and a register of sources. Each line below opens the guide to that chapter.</p>
      <ol class="toc-list toc-solo">${row(intro)}</ol>
      ${partBlocks}
      <ol class="toc-list toc-solo toc-back">
        ${row(epilogue)}
        <li class="toc-row">
          <span class="toc-num toc-num-blank" aria-hidden="true"></span>
          <div class="toc-body">
            <a class="toc-title" href="${ctx.root}workbook.html"><span class="toc-kind">Reader Workbook</span> ${text(workbook.title)}</a>
            <span class="toc-gist">Seven worksheets, five warning questions and twelve principles.</span>
          </div>
          <span class="toc-pages">${pagesShort(workbook.pages)}</span>
        </li>
        <li class="toc-row">
          <span class="toc-num toc-num-blank" aria-hidden="true"></span>
          <div class="toc-body">
            <a class="toc-title" href="${ctx.root}sources.html">Notes and Source Register</a>
            <span class="toc-gist">The eight sources behind the facts the story relies on.</span>
          </div>
          <span class="toc-pages">${pagesShort(sources.pages)}</span>
        </li>
        <li class="toc-row toc-gap">
          <span class="toc-num toc-num-blank" aria-hidden="true"></span>
          <div class="toc-body"><span class="toc-gap-note">This row is empty on purpose. <a href="${attr(chapterHref(ctx, epilogue))}">The epilogue explains.</a></span></div>
          <span class="toc-pages" aria-hidden="true"></span>
        </li>
      </ol>
      <p class="toc-note">${text(book.pageNote)}</p>
    </div>
  </section>`;
}

function explore(ctx) {
  const items = home.explore
    .map(
      (e) => `<li class="explore-item">
        <a class="explore-title" href="${ctx.root}${attr(e.href)}">${text(e.title)}</a>
        <p>${inline(ctx, e.text)}</p>
      </li>`,
    )
    .join('\n');
  return `<section class="explore" aria-labelledby="explore-h">
    <div class="wrap">
      <h2 id="explore-h">Four ways to explore</h2>
      <ul class="explore-list">${items}</ul>
    </div>
  </section>`;
}

export function homePage(ctx) {
  const main = `<div class="home">
  <section class="hero">
    <div class="wrap">
      <h1>${text(book.title)}</h1>
      <p class="hero-lede">${text(home.lede)}</p>
      <div class="hero-grid">
        <div class="hero-overview prose">
          ${paras(ctx, home.overview)}
          <p class="hero-links"><a class="button" href="#contents">See the contents</a> <a class="button button-quiet" href="${attr(chapterHref(ctx, chapterById('introduction')))}">Start with the introduction</a></p>
        </div>
        ${ledger(ctx)}
      </div>
    </div>
  </section>

  ${contents(ctx)}

  ${explore(ctx)}

  <section class="guide-note">
    <div class="wrap">
      <p>${inline(ctx, home.guideNote)} <a href="${ctx.root}about.html">About this guide</a></p>
    </div>
  </section>
</div>`;
  return {
    title: '',
    description: `A reader's guide to ${book.title} by ${book.author}: a plain-language guide to every chapter, the threads that connect them, a story timeline and worked examples you can adjust.`,
    main,
    scripts: [],
    bodyClass: 'page-home',
  };
}
