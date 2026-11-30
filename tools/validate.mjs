// Checks that the content files agree with each other. The build refuses to run
// if any of these fail, and `npm test` runs them too.
//
// Run directly:  node tools/validate.mjs

import { fileURLToPath } from 'node:url';
import { parts } from '../content/book.mjs';
import { chapters } from '../content/chapters.mjs';
import { moments, periods, people } from '../content/moments.mjs';
import { threads, threadGroups } from '../content/threads.mjs';
import { worksheets, fiveQuestions, principles, sources } from '../content/workbook.mjs';
import { napkins, sorter } from '../content/exercises.mjs';

export const BOOK_PAGES = 106;

export function validateContent() {
  const problems = [];
  const bad = (msg) => problems.push(msg);
  const isPages = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger) && p[0] >= 1 && p[1] <= BOOK_PAGES && p[0] <= p[1];
  const within = (inner, outer) => inner[0] >= outer[0] && inner[1] <= outer[1];
  const unique = (list, what) => {
    const seen = new Set();
    for (const x of list) {
      if (seen.has(x)) bad(`Duplicate ${what}: ${x}`);
      seen.add(x);
    }
  };

  // --- chapters ---
  const chapterIds = chapters.map((c) => c.id);
  unique(chapterIds, 'chapter id');
  const chapterSet = new Set(chapterIds);
  const numbered = chapters.filter((c) => c.kind === 'chapter');
  if (numbered.length !== 12) bad(`Expected 12 numbered chapters, found ${numbered.length}`);
  numbered.forEach((c, i) => {
    if (c.number !== i + 1) bad(`${c.id}: expected number ${i + 1}, found ${c.number}`);
  });
  const partIds = new Set(parts.map((p) => p.id));
  const worksheetIds = new Set(worksheets.map((w) => w.id));
  const noteNumbers = new Set(sources.notes.map((n) => n.n));
  const labIds = new Set([...Object.keys(napkins), sorter.id]);
  let previousEnd = 0;
  for (const c of chapters) {
    if (!isPages(c.pages)) bad(`${c.id}: bad pages ${JSON.stringify(c.pages)}`);
    if (c.pages[0] <= previousEnd) bad(`${c.id}: pages overlap the previous chapter`);
    previousEnd = c.pages[1];
    if (c.part && !partIds.has(c.part)) bad(`${c.id}: unknown part ${c.part}`);
    if (c.kind === 'chapter' && !c.part) bad(`${c.id}: a numbered chapter needs a part`);
    if (!c.gist || !c.idea?.length || !c.scene || !Array.isArray(c.changes)) bad(`${c.id}: missing gist, idea, scene or changes`);
    if (c.kind === 'chapter' && !c.changes.length) bad(`${c.id}: a numbered chapter says what John changes`);
    if (!isPages(c.scene.pages) || !within(c.scene.pages, c.pages)) bad(`${c.id}: scene pages ${JSON.stringify(c.scene.pages)} fall outside the chapter`);
    for (const ch of c.changes) {
      if (!isPages(ch.pages) || !within(ch.pages, c.pages)) bad(`${c.id}: a "changes" item has pages ${JSON.stringify(ch.pages)} outside the chapter`);
    }
    if (c.also && !isPages(c.also.pages)) bad(`${c.id}: bad pages on "also"`);
    for (const k of c.connections) {
      if (!chapterSet.has(k.to)) bad(`${c.id}: connection to unknown chapter ${k.to}`);
      if (k.to === c.id) bad(`${c.id}: connects to itself`);
    }
    unique(c.connections.map((k) => `${c.id}->${k.to}`), 'connection');
    for (const w of c.worksheets) if (!worksheetIds.has(w)) bad(`${c.id}: unknown worksheet ${w}`);
    for (const n of c.notes) if (!noteNumbers.has(n)) bad(`${c.id}: unknown note ${n}`);
    if (c.lab && !labIds.has(c.lab)) bad(`${c.id}: unknown lab ${c.lab}`);
    if (c.kind === 'chapter' && c.principle !== c.number) bad(`${c.id}: principle should be ${c.number}`);
    if (c.kind !== 'chapter' && c.principle != null) bad(`${c.id}: only numbered chapters carry a principle`);
    if (c.kind === 'chapter' && c.number >= 4 && c.number <= 8 && !c.mistake) bad(`${c.id}: Part Two chapters name a mistake`);
  }
  for (const p of parts) {
    const inPart = chapters.filter((c) => c.part === p.id).map((c) => c.number);
    if (JSON.stringify(inPart) !== JSON.stringify(p.chapters)) bad(`Part ${p.id}: chapters ${inPart} do not match ${p.chapters}`);
  }

  // --- moments ---
  const momentIds = moments.map((m) => m.id);
  unique(momentIds, 'moment id');
  const momentIndex = new Map(momentIds.map((id, i) => [id, i]));
  const periodIds = new Set(periods.map((p) => p.id));
  const peopleIds = new Set(people.map((p) => p.id));
  const chapterById = new Map(chapters.map((c) => [c.id, c]));
  let lastPeriod = -1;
  for (const m of moments) {
    const c = chapterById.get(m.chapter);
    if (!c) {
      bad(`moment ${m.id}: unknown chapter ${m.chapter}`);
      continue;
    }
    if (!isPages(m.pages) || !within(m.pages, c.pages)) bad(`moment ${m.id}: pages ${JSON.stringify(m.pages)} fall outside ${c.id}`);
    if (m.period !== null && !periodIds.has(m.period)) bad(`moment ${m.id}: unknown period ${m.period}`);
    if (m.period && !m.when) bad(`moment ${m.id}: a dated moment needs "when"`);
    if (m.period) {
      const pi = periods.findIndex((p) => p.id === m.period);
      if (pi < lastPeriod) bad(`moment ${m.id}: out of period order`);
      lastPeriod = pi;
    }
    for (const p of m.people) if (!peopleIds.has(p)) bad(`moment ${m.id}: unknown person ${p}`);
    if (m.toldAfter && !momentIndex.has(m.toldAfter)) bad(`moment ${m.id}: toldAfter unknown moment ${m.toldAfter}`);
    for (const to of m.leadsTo) {
      if (!momentIndex.has(to)) bad(`moment ${m.id}: leadsTo unknown moment ${to}`);
      else if (momentIndex.get(to) <= momentIndex.get(m.id)) bad(`moment ${m.id}: leadsTo ${to}, which does not come later`);
      else if (!moments[momentIndex.get(to)].period) bad(`moment ${m.id}: leadsTo ${to}, which is not on the timeline`);
    }
    unique(m.leadsTo.map((t) => `${m.id}->${t}`), 'leadsTo link');
    if (!m.title || !m.text) bad(`moment ${m.id}: missing title or text`);
  }

  // --- threads ---
  unique(threads.map((t) => t.id), 'thread id');
  const groupIds = new Set(threadGroups.map((g) => g.id));
  for (const t of threads) {
    if (!groupIds.has(t.group)) bad(`thread ${t.id}: unknown group ${t.group}`);
    if (t.moments.length < 3) bad(`thread ${t.id}: fewer than three moments`);
    unique(t.moments.map((id) => `${t.id}:${id}`), 'thread moment');
    for (const id of t.moments) if (!momentIndex.has(id)) bad(`thread ${t.id}: unknown moment ${id}`);
    const spans = new Set(t.moments.map((id) => moments[momentIndex.get(id)]?.chapter));
    if (spans.size < 2) bad(`thread ${t.id}: stays inside one chapter`);
    if (!t.watch || !t.learn || !t.name || !t.short) bad(`thread ${t.id}: missing name, short, watch or learn`);
  }

  // --- workbook and sources ---
  unique(worksheets.map((w) => w.id), 'worksheet id');
  for (const w of worksheets) {
    if (!isPages(w.pages)) bad(`worksheet ${w.id}: bad pages`);
    for (const id of w.from) if (!chapterSet.has(id)) bad(`worksheet ${w.id}: unknown chapter ${id}`);
    for (const e of w.explicit) if (!chapterSet.has(e.to)) bad(`worksheet ${w.id}: unknown chapter ${e.to}`);
    // a chapter that lists the worksheet should be one the worksheet says it grows from, and vice versa
    const listed = chapters.filter((c) => c.worksheets.includes(w.id)).map((c) => c.id).filter((id) => id !== 'introduction');
    for (const id of listed) if (!w.from.includes(id)) bad(`worksheet ${w.id}: ${id} lists it, but the worksheet's "from" does not include ${id}`);
    for (const id of w.from) if (!listed.includes(id)) bad(`worksheet ${w.id}: "from" includes ${id}, which does not list the worksheet`);
  }
  if (principles.items.length !== 12) bad('Expected twelve principles');
  principles.items.forEach((p, i) => {
    if (p.n !== i + 1) bad(`principle ${i + 1}: wrong number ${p.n}`);
    if (p.page < principles.pages[0] || p.page > principles.pages[1]) bad(`principle ${p.n}: page outside the workbook`);
  });
  if (fiveQuestions.questions.map((q) => q.chapter).join() !== '4,5,6,7,8') bad('The five questions should map to chapters 4 to 8 in order');
  for (const n of sources.notes) {
    for (const id of n.usedIn) if (!chapterSet.has(id)) bad(`note ${n.n}: unknown chapter ${id}`);
    const cites = chapters.filter((c) => c.notes.includes(n.n)).map((c) => c.id).sort();
    if (JSON.stringify(cites) !== JSON.stringify([...n.usedIn].sort())) bad(`note ${n.n}: usedIn ${n.usedIn} does not match the chapters that list it (${cites})`);
    for (const l of n.links) if (!/^https:\/\//.test(l.url)) bad(`note ${n.n}: link is not https: ${l.url}`);
  }

  // --- exercises ---
  for (const [id, n] of Object.entries(napkins)) {
    const c = chapterById.get(n.chapter);
    if (n.id !== id) bad(`napkin ${id}: id mismatch`);
    if (!c) bad(`napkin ${id}: unknown chapter`);
    else {
      if (!within(n.pages, c.pages)) bad(`napkin ${id}: pages outside its chapter`);
      if (c.lab !== id) bad(`napkin ${id}: ${c.id} does not embed it`);
    }
  }
  for (const it of sorter.items) {
    const c = chapterById.get(it.chapter);
    if (!c) bad(`sorter item ${it.id}: unknown chapter`);
    else if (!within(it.pages, c.pages)) bad(`sorter item ${it.id}: pages outside its chapter`);
    if (!(it.answer in sorter.choices)) bad(`sorter item ${it.id}: unknown answer ${it.answer}`);
  }
  unique(sorter.items.map((i) => i.id), 'sorter item id');

  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = validateContent();
  if (problems.length) {
    console.error(`Content problems (${problems.length}):`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log('Content is consistent.');
}
