// The threads page. Every thread is rendered in full, so the page reads top to
// bottom without JavaScript. With it, docs/assets/js/threads.js shows one thread
// at a time and keeps the choice in the URL (#forced, #veltrix, ...).

import { chapters } from '../content/chapters.mjs';
import { moments } from '../content/moments.mjs';
import { threads, threadGroups } from '../content/threads.mjs';
import { attr, text, inline, chapterHref, chapterName, chapterInSentence, pagesCap, sentenceList } from './helpers.mjs';

const chapterIndex = new Map(chapters.map((c, i) => [c.id, i]));
const momentById = new Map(moments.map((m) => [m.id, m]));
const momentIndex = new Map(moments.map((m, i) => [m.id, i]));

/** Position of a moment when listing by chapter: flashbacks follow the scene that tells them. */
function toldKey(m) {
  return m.toldAfter ? toldKey(momentById.get(m.toldAfter)) + 0.01 : momentIndex.get(m.id);
}

export function threadMoments(t) {
  return t.moments
    .map((id) => {
      const m = momentById.get(id);
      if (!m) throw new Error(`Thread ${t.id} lists unknown moment ${id}`);
      return m;
    })
    .sort((a, b) => chapterIndex.get(a.chapter) - chapterIndex.get(b.chapter) || toldKey(a) - toldKey(b));
}

export function threadChapters(t) {
  const ids = new Set(threadMoments(t).map((m) => m.chapter));
  return chapters.filter((c) => ids.has(c.id));
}

/** "the introduction and chapters 2, 5 and 10" */
function presenceSentence(t) {
  const cs = threadChapters(t);
  const nums = cs.filter((c) => c.number).map((c) => c.number);
  const bits = [];
  if (cs.some((c) => c.id === 'introduction')) bits.push('the introduction');
  if (nums.length === 1) bits.push(`chapter ${nums[0]}`);
  if (nums.length > 1) bits.push(`chapters ${sentenceList(nums.map(String))}`);
  if (cs.some((c) => c.id === 'epilogue')) bits.push('the epilogue');
  return sentenceList(bits);
}

function dots(t) {
  const ids = new Set(threadChapters(t).map((c) => c.id));
  return `<span class="dots" aria-hidden="true">${chapters
    .map((c) => `<i class="dot${ids.has(c.id) ? ' on' : ''}${c.part ? ` part-${c.part}` : ''}"></i>`)
    .join('')}</span>`;
}

function spine(ctx, t) {
  const list = threadMoments(t);
  const byChapter = new Map();
  for (const m of list) {
    if (!byChapter.has(m.chapter)) byChapter.set(m.chapter, []);
    byChapter.get(m.chapter).push(m);
  }
  const rows = [];
  let gap = [];
  const flushGap = () => {
    if (!gap.length) return;
    const names = gap.map((c) => (c.number ? String(c.number) : c.label));
    const allNumbered = gap.every((c) => c.number);
    let label;
    if (gap.length === 1) label = chapterName(gap[0]);
    else if (allNumbered && gap.length === 2) label = `Chapters ${names[0]} and ${names[1]}`;
    else if (allNumbered) label = `Chapters ${names[0]} to ${names[names.length - 1]}`;
    else label = sentenceList(gap.map((c) => chapterName(c)));
    rows.push(`<li class="spine-gap"><span class="spine-gap-label">${text(label)}</span><span class="spine-gap-note">not on this thread</span></li>`);
    gap = [];
  };
  for (const c of chapters) {
    const ms = byChapter.get(c.id);
    if (!ms) {
      gap.push(c);
      continue;
    }
    flushGap();
    const items = ms
      .map((m) => {
        const when = m.when ? `<span class="moment-when">${text(m.when)}</span>` : '';
        return `<li class="spine-moment">
          ${when}
          <h4>${text(m.title)}</h4>
          <p>${inline(ctx, m.text)}</p>
          <p class="ref">${pagesCap(m.pages)}</p>
        </li>`;
      })
      .join('\n');
    rows.push(`<li class="spine-chapter">
      <h3><a href="${attr(chapterHref(ctx, c))}"><span class="spine-num">${text(chapterName(c))}</span> <span class="spine-title">${text(c.title)}</span></a></h3>
      <ul class="spine-moments">${items}</ul>
    </li>`);
  }
  flushGap();
  return `<ol class="spine">${rows.join('\n')}</ol>`;
}

export function threadsPage(ctx) {
  const picker = threadGroups
    .map((g) => {
      const list = threads.filter((t) => t.group === g.id);
      return `<div class="picker-group">
        <h3>${text(g.title)}</h3>
        <ul>${list
          .map(
            (t) => `<li><a class="picker-link" href="#${attr(t.id)}" data-thread-link="${attr(t.id)}">
            <span class="picker-name">${text(t.short)}</span>
            ${dots(t)}
            <span class="vh">, in ${text(presenceSentence(t))}</span>
          </a></li>`,
          )
          .join('')}</ul>
      </div>`;
    })
    .join('\n');

  const sections = threads
    .map((t) => {
      const n = threadMoments(t).length;
      return `<section class="thread" id="${attr(t.id)}" data-thread="${attr(t.id)}" aria-labelledby="${attr(t.id)}-h" tabindex="-1">
      <h2 id="${attr(t.id)}-h">${text(t.name)}</h2>
      <p class="thread-watch">${inline(ctx, t.watch)}</p>
      <p class="thread-presence">${n} moments, in ${text(presenceSentence(t))}. ${dots(t)}</p>
      ${spine(ctx, t)}
      <div class="thread-learn">
        <h3>What following this thread shows</h3>
        <p>${inline(ctx, t.learn)}</p>
      </div>
    </section>`;
    })
    .join('\n\n');

  const main = `<div class="threads-page">
  <header class="page-head">
    <div class="wrap">
      <h1>Follow a thread</h1>
      <p class="page-lede">The book plants things early and collects on them later. Pick an idea, a holding or a person, and see each chapter that builds on it, in order, with the chapters that leave it alone marked too.</p>
      <p class="page-how">What you can learn here: how a detail that looks minor in one chapter, such as some money in the wrong account, turns out to decide another. The row of marks beside each thread shows where in the book it surfaces, from the introduction on the left to the epilogue on the right.</p>
    </div>
  </header>
  <div class="wrap threads-layout" data-threads>
    <nav class="thread-picker" aria-label="Threads" data-thread-picker>
      <h2 class="picker-title">Choose a thread</h2>
      <button type="button" class="picker-toggle" data-picker-toggle hidden aria-expanded="false" aria-controls="picker-groups"><span class="picker-toggle-label">Thread</span><span class="picker-toggle-current" data-picker-current></span><span class="picker-toggle-action">Change</span></button>
      <div class="picker-groups" id="picker-groups">
        ${picker}
      </div>
    </nav>
    <div class="thread-view" data-thread-view>
      ${sections}
    </div>
  </div>
</div>`;

  return {
    title: 'Follow a thread',
    description: `${threads.length} threads through The Investor Who Learned to Subtract: pick an idea, a holding or a person and see how each chapter builds on it.`,
    main,
    scripts: ['assets/js/threads.js'],
    bodyClass: 'page-threads',
  };
}
