// A chapter page: the idea, a scene to look for, what changes, the principle,
// and how the chapter connects to the rest of the book.

import { parts } from '../content/book.mjs';
import { chapters } from '../content/chapters.mjs';
import { moments } from '../content/moments.mjs';
import { threads } from '../content/threads.mjs';
import { worksheets, principles } from '../content/workbook.mjs';
import { chapterList } from './layout.mjs';
import { exercise, exerciseScripts } from './exercises.mjs';
import {
  attr, text, inline, paras, chapterById, chapterHref, chapterName, chapterFull, pagesLong, pagesCap, pagesShort, sentenceList,
} from './helpers.mjs';

const order = chapters.map((c) => c.id);

function threadsThrough(chapterId) {
  const momentChapter = new Map(moments.map((m) => [m.id, m.chapter]));
  return threads.filter((t) => t.moments.some((id) => momentChapter.get(id) === chapterId));
}

function whereLine(ctx, c) {
  if (c.part) {
    const p = parts.find((x) => x.id === c.part);
    return `<p class="where"><a href="${ctx.root}index.html#part-${attr(p.id)}">${text(p.label)}: ${text(p.title)}</a><span class="where-sep" aria-hidden="true"></span><span>Chapter ${c.number} of 12</span></p>`;
  }
  const what = c.kind === 'front' ? 'Before Part One' : 'After Part Three';
  return `<p class="where"><span>${text(c.label)}</span><span class="where-sep" aria-hidden="true"></span><span>${what}</span></p>`;
}

function pager(ctx, c) {
  const i = order.indexOf(c.id);
  const prev = i > 0 ? chapters[i - 1] : null;
  const next = i < chapters.length - 1 ? chapters[i + 1] : null;
  const link = (ch, dir) =>
    ch
      ? `<a class="pager-link pager-${dir}" href="${attr(chapterHref(ctx, ch))}" rel="${dir}"><span class="pager-dir">${dir === 'prev' ? 'Previous' : 'Next'}</span><span class="pager-name">${text(chapterFull(ch))}</span></a>`
      : dir === 'prev'
        ? `<a class="pager-link pager-prev" href="${ctx.root}index.html#contents"><span class="pager-dir">Back to</span><span class="pager-name">Contents</span></a>`
        : `<a class="pager-link pager-next" href="${ctx.root}workbook.html"><span class="pager-dir">Next</span><span class="pager-name">The Reader Workbook</span></a>`;
  return `<nav class="pager" aria-label="Previous and next chapter">${link(prev, 'prev')}${link(next, 'next')}</nav>`;
}

function connectionsBlock(ctx, c) {
  const here = order.indexOf(c.id);
  const li = (k) => {
    const other = chapterById(k.to);
    return `<li><a class="conn-chapter" href="${attr(chapterHref(ctx, other))}">${text(chapterFull(other))}</a><span class="conn-text">${inline(ctx, k.text)}</span></li>`;
  };
  const earlier = c.connections.filter((k) => order.indexOf(k.to) < here);
  const later = c.connections.filter((k) => order.indexOf(k.to) > here);
  const group = (title, list) =>
    list.length ? `<div class="conn-group"><h3>${title}</h3><ul class="conn-list">${list.map(li).join('\n')}</ul></div>` : '';
  return group('Picks up from earlier', earlier) + group('Comes back later', later);
}

function marginBlock(ctx, c) {
  const bits = [];
  const ws = c.worksheets
    .map((id) => worksheets.find((w) => w.id === id))
    .map((w) => `<li><a href="${ctx.root}workbook.html#worksheet-${w.id.toLowerCase()}">Worksheet ${w.id}: ${text(w.title)}</a></li>`);
  if (ws.length) bits.push(`<h3>In the workbook</h3><ul>${ws.join('')}</ul>`);
  if (c.notes.length) {
    const notes = c.notes.map((n) => `<li><a href="${ctx.root}sources.html#note-${n}">Note ${n}</a></li>`);
    bits.push(`<h3>Sources the chapter cites</h3><ul>${notes.join('')}</ul>`);
  }
  return bits.join('\n');
}

export function chapterPage(ctx, c) {
  const title = c.number ? `Chapter ${c.number}: ${c.title}` : `${c.label}: ${c.title}`;
  const through = threadsThrough(c.id);
  const principle = c.principle ? principles.items.find((p) => p.n === c.principle) : null;

  const mistake = c.mistake
    ? `<p class="mistake"><span class="minus" aria-hidden="true">−</span><span>Mistake ${text(c.mistake.ordinal)}: ${text(c.mistake.name)}</span></p>`
    : '';

  const also = c.also
    ? `<section class="row" aria-labelledby="also-h">
      <div class="row-main">
        <h2 id="also-h">${text(c.also.title)}</h2>
        <p>${inline(ctx, c.also.text)}</p>
      </div>
      <aside class="row-margin"><p class="ref">${pagesCap(c.also.pages)}</p></aside>
    </section>`
    : '';

  const lab = c.lab
    ? `<section class="row row-wide" aria-label="Try it yourself">
      ${exercise(ctx, c.lab, { heading: 'h2', showSource: false })}
    </section>`
    : '';

  const principleBlock = principle
    ? `<section class="row" aria-labelledby="principle-h">
      <div class="row-main">
        <h2 id="principle-h">The principle John keeps</h2>
        <p class="principle">${inline(ctx, principle.text)}</p>
      </div>
      <aside class="row-margin"><p class="ref">The gist of principle ${principle.n} of 12 in the <a href="${ctx.root}workbook.html#principles">Reader Workbook</a>, page ${principle.page}.</p></aside>
    </section>`
    : '';

  // A part of the book as short as the epilogue has nothing to list here.
  const changesBlock = c.changes.length
    ? `<section class="row" aria-labelledby="changes-h">
      <div class="row-main">
        <h2 id="changes-h">${text(c.changesTitle ?? 'What John changes')}</h2>
        <ul class="changes">
          ${c.changes.map((x) => `<li>${inline(ctx, x.text)} <span class="ref">${pagesShort(x.pages)}</span></li>`).join('\n          ')}
        </ul>
      </div>
    </section>`
    : '';

  const threadChips = through.length
    ? `<div class="conn-group"><h3>Threads running through this ${c.number ? 'chapter' : 'part'}</h3>
        <ul class="chips">${through.map((t) => `<li><a class="chip" href="${ctx.root}threads.html#${attr(t.id)}">${text(t.short)}</a></li>`).join('')}</ul></div>`
    : '';

  const margin = marginBlock(ctx, c);

  const main = `<article class="chapter" data-chapter="${attr(c.id)}">
  <header class="chapter-head">
    <div class="wrap">
      ${whereLine(ctx, c)}
      <h1>${text(c.title)}</h1>
      ${mistake}
      <p class="gist">${inline(ctx, c.gist)}</p>
      <p class="chapter-pages">In the book: ${pagesLong(c.pages)}</p>
    </div>
  </header>

  <div class="wrap rows">
    <section class="row" aria-labelledby="idea-h">
      <div class="row-main prose">
        <h2 id="idea-h">The idea in plain language</h2>
        ${paras(ctx, c.idea)}
      </div>
    </section>

    <section class="row" aria-labelledby="scene-h">
      <div class="row-main">
        <h2 id="scene-h">A scene to look for</h2>
        <div class="scene">
          <h3>${text(c.scene.title)}</h3>
          <p>${inline(ctx, c.scene.text)}</p>
        </div>
      </div>
      <aside class="row-margin"><p class="ref">${pagesCap(c.scene.pages)}</p></aside>
    </section>

    ${also}

    ${lab}

    ${changesBlock}

    ${principleBlock}

    <section class="row" aria-labelledby="connects-h">
      <div class="row-main">
        <h2 id="connects-h">How it connects</h2>
        ${connectionsBlock(ctx, c)}
        ${threadChips}
      </div>
      ${margin ? `<aside class="row-margin margin-links">${margin}</aside>` : ''}
    </section>
  </div>

  <div class="wrap chapter-foot">
    ${pager(ctx, c)}
    <nav class="all-chapters" aria-label="All chapters">
      <h2>All chapters</h2>
      ${chapterList(ctx, c.id)}
    </nav>
  </div>
</article>`;

  return {
    title,
    description: `${title}. ${c.gist} A reader's guide to the chapter: the idea, a scene to look for, and how it connects to the rest of the book.`,
    main,
    scripts: c.lab ? exerciseScripts([c.lab]) : [],
    bodyClass: 'page-chapter',
  };
}
