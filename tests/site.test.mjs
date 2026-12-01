// Checks on the content files and on the built pages in docs/.
// No browser needed: these read files.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderSite } from '../tools/build.mjs';
import { validateContent } from '../tools/validate.mjs';
import { chapters } from '../content/chapters.mjs';
import { moments } from '../content/moments.mjs';
import { threads } from '../content/threads.mjs';
import { principles, worksheets, sources } from '../content/workbook.mjs';
import { sorter } from '../content/exercises.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docs = path.join(repo, 'docs');
const pages = renderSite();
const pageByFile = new Map(pages.map((p) => [p.file, p.html]));

/** Text of a page with tags, scripts and comments removed. */
const visibleText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// --- content --------------------------------------------------------------------------

test('content files agree with each other', () => {
  assert.deepEqual(validateContent(), []);
});

test('the book\'s structure is all there', () => {
  assert.equal(chapters.length, 14, 'introduction, twelve chapters, epilogue');
  assert.equal(chapters.filter((c) => c.kind === 'chapter').length, 12);
  assert.equal(chapters.filter((c) => c.mistake).length, 5, 'five mistakes');
  assert.deepEqual(chapters.filter((c) => c.mistake).map((c) => c.number), [4, 5, 6, 7, 8]);
  assert.equal(principles.items.length, 12);
  assert.equal(worksheets.length, 7);
  assert.equal(sources.notes.length, 8);
});

test('every chapter explains an idea, points to a scene and connects to other chapters', () => {
  for (const c of chapters) {
    assert.ok(c.idea.length >= 2, `${c.id}: idea`);
    assert.ok(c.scene.title && c.scene.text.length > 80, `${c.id}: scene`);
    assert.ok(c.connections.length >= 3, `${c.id}: at least three connections`);
  }
});

test('threads and the exercise cover the book', () => {
  assert.ok(threads.length >= 8);
  const reached = new Set(threads.flatMap((t) => t.moments).map((id) => moments.find((m) => m.id === id).chapter));
  for (const c of chapters) assert.ok(reached.has(c.id), `${c.id} appears on at least one thread`);
  assert.equal(sorter.items.length, 10);
  assert.ok(sorter.items.some((i) => i.answer === 'review') && sorter.items.some((i) => i.answer === 'note'));
});

// The guide is a companion to the book, not a replacement for it. These are the
// approximate word counts of each part of the 106-page draft (the introduction's
// figure includes the Note to the Reader that its guide also describes), and the
// tests below keep what the guide says about each part to a fraction of that.
const BOOK_WORDS = {
  introduction: 630, 'chapter-01': 1170, 'chapter-02': 880, 'chapter-03': 860, 'chapter-04': 1120, 'chapter-05': 1000,
  'chapter-06': 910, 'chapter-07': 1040, 'chapter-08': 1310, 'chapter-09': 1070, 'chapter-10': 1120, 'chapter-11': 1390,
  'chapter-12': 880, epilogue: 120,
};
const WORKBOOK_WORDS = 1820;
const countWords = (s) => String(s).split(/\s+/).filter(Boolean).length;
const guideWords = (c) =>
  c.idea.reduce((n, p) => n + countWords(p), 0) + (c.also ? countWords(c.also.text) : 0) + countWords(c.scene.text) +
  c.changes.reduce((n, x) => n + countWords(x.text), 0);

test('each chapter guide is far shorter than its chapter', () => {
  let guide = 0;
  let book = 0;
  for (const c of chapters) {
    const words = guideWords(c);
    guide += words;
    book += BOOK_WORDS[c.id];
    // The epilogue is a single short page, so a share of it means little. Cap it by count instead.
    if (c.id === 'epilogue') assert.ok(words <= 70, `epilogue: ${words} words`);
    else assert.ok(words <= 0.3 * BOOK_WORDS[c.id], `${c.id}: ${words} words is more than 30% of a chapter of about ${BOOK_WORDS[c.id]}`);
  }
  assert.ok(guide <= 0.25 * book, `the chapter guides come to ${guide} words, more than a quarter of the ${book} they describe`);
});

test('the timeline and the workbook page stay brief too', () => {
  for (const m of moments) assert.ok(countWords(m.text) <= 32, `${m.id}: ${countWords(m.text)} words. A moment is one or two short sentences`);
  const timeline = moments.reduce((n, m) => n + countWords(m.text), 0);
  assert.ok(timeline <= 1400, `timeline text is ${timeline} words`);
  for (const w of worksheets) assert.ok(countWords(w.asks) <= 45, `Worksheet ${w.id}: ${countWords(w.asks)} words`);
  for (const p of principles.items) assert.ok(countWords(p.text) <= 22, `principle ${p.n}: ${countWords(p.text)} words. One line each`);
  const workbookText = worksheets.reduce((n, w) => n + countWords(w.asks), 0) + principles.items.reduce((n, p) => n + countWords(p.text), 0);
  assert.ok(workbookText <= 0.3 * WORKBOOK_WORDS, `workbook descriptions are ${workbookText} words`);
});

// --- built pages -------------------------------------------------------------------------

test('the build produces every page', () => {
  const files = pages.map((p) => p.file).sort();
  const expected = [
    'about.html', 'index.html', 'sources.html', 'threads.html', 'timeline.html', 'try.html', 'whos-who.html', 'workbook.html',
    ...chapters.map((c) => `chapters/${c.id}.html`),
  ].sort();
  assert.deepEqual(files, expected);
});

test('docs/ is up to date with content/ and templates/ (run "npm run build" if this fails)', () => {
  for (const p of pages) {
    const file = path.join(docs, p.file);
    assert.ok(existsSync(file), `${p.file} is missing from docs/`);
    assert.equal(readFileSync(file, 'utf8'), p.html, `${p.file} is stale`);
  }
  const onDisk = walk(docs).filter((f) => f.endsWith('.html')).map((f) => path.relative(docs, f).split(path.sep).join('/')).sort();
  assert.deepEqual(onDisk, pages.map((p) => p.file).sort(), 'no leftover pages in docs/');
});

test('every page has the basics', () => {
  for (const [file, html] of pageByFile) {
    assert.match(html, /^<!doctype html>/, `${file}: doctype`);
    assert.match(html, /<html lang="en">/, `${file}: lang`);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/, `${file}: viewport`);
    assert.match(html, /<title>[^<]{10,}<\/title>/, `${file}: title`);
    assert.match(html, /<meta name="description" content="[^"]{40,}">/, `${file}: description`);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${file}: exactly one h1`);
    assert.match(html, /<a class="skip" href="#main">/, `${file}: skip link`);
    assert.match(html, /<main id="main"/, `${file}: main landmark`);
    assert.match(html, /Nothing here is investment, financial, tax or legal advice/, `${file}: disclaimer in the footer`);
  }
});

test('titles are unique', () => {
  const titles = [...pageByFile.values()].map((h) => /<title>([^<]*)<\/title>/.exec(h)[1]);
  assert.equal(new Set(titles).size, titles.length);
});

test('ids are unique within each page', () => {
  for (const [file, html] of pageByFile) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    assert.deepEqual(dupes, [], `${file}: duplicate ids`);
  }
});

test('every internal link, script, stylesheet and anchor resolves', () => {
  const idsByFile = new Map([...pageByFile].map(([f, h]) => [f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
  const problems = [];
  for (const [file, html] of pageByFile) {
    const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    for (const ref of refs) {
      if (/^(https?:|data:|mailto:)/.test(ref)) continue;
      if (ref.startsWith('/')) {
        problems.push(`${file}: root-absolute URL ${ref} (the site must work from any folder)`);
        continue;
      }
      const [rawPath, hash] = ref.split('#');
      const target = rawPath ? path.posix.normalize(path.posix.join(path.posix.dirname(file), rawPath)) : file;
      if (target.startsWith('..')) {
        problems.push(`${file}: ${ref} points outside the site`);
        continue;
      }
      if (target.endsWith('.html')) {
        if (!pageByFile.has(target)) problems.push(`${file}: ${ref} has no page`);
        else if (hash && !idsByFile.get(target).has(hash)) problems.push(`${file}: ${ref} has no such anchor`);
      } else if (!existsSync(path.join(docs, target))) {
        problems.push(`${file}: ${ref} is missing from docs/`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('external links are https and only appear on the sources page', () => {
  for (const [file, html] of pageByFile) {
    const external = [...html.matchAll(/\shref="(https?:[^"]+)"/g)].map((m) => m[1]);
    if (file !== 'sources.html') assert.deepEqual(external, [], `${file} links off-site`);
    for (const url of external) assert.match(url, /^https:\/\//);
  }
});

test('the home page has an overview and a linked table of contents', () => {
  const home = pageByFile.get('index.html');
  assert.match(home, /id="contents"/);
  for (const c of chapters) assert.ok(home.includes(`href="chapters/${c.id}.html"`), `contents links to ${c.id}`);
  for (const part of ['part-one', 'part-two', 'part-three']) assert.ok(home.includes(`id="${part}"`), part);
  assert.ok(home.includes('href="workbook.html"') && home.includes('href="sources.html"'));
});

test('chapter pages link to the chapters before and after them', () => {
  chapters.forEach((c, i) => {
    const html = pageByFile.get(`chapters/${c.id}.html`);
    if (i > 0) assert.ok(html.includes(`href="../chapters/${chapters[i - 1].id}.html" rel="prev"`), `${c.id}: previous`);
    if (i < chapters.length - 1) assert.ok(html.includes(`href="../chapters/${chapters[i + 1].id}.html" rel="next"`), `${c.id}: next`);
    assert.ok(html.includes('aria-current="page"'), `${c.id}: marks itself in the chapter list`);
    for (const k of c.connections) assert.ok(html.includes(`href="../chapters/${k.to}.html"`), `${c.id}: links to ${k.to}`);
  });
});

test('chapter pages give page references', () => {
  for (const c of chapters) {
    const text = visibleText(pageByFile.get(`chapters/${c.id}.html`)).toLowerCase();
    const [a, b] = c.pages;
    assert.ok(text.includes(a === b ? `page ${a}` : `pages ${a}–${b}`), `${c.id}: chapter pages`);
    const [x, y] = c.scene.pages;
    assert.ok(text.includes(x === y ? `page ${x}` : `pages ${x}–${y}`), `${c.id}: scene pages`);
  }
});

test('the exercises are embedded where the book works them', () => {
  assert.match(pageByFile.get('chapters/chapter-04.html'), /data-napkin="borrowing"/);
  assert.match(pageByFile.get('chapters/chapter-05.html'), /data-napkin="look-through"/);
  assert.match(pageByFile.get('chapters/chapter-06.html'), /data-napkin="fees"/);
  assert.match(pageByFile.get('chapters/chapter-09.html'), /data-sorter/);
  const all = pageByFile.get('try.html');
  for (const marker of ['data-napkin="borrowing"', 'data-napkin="look-through"', 'data-napkin="fees"', 'data-sorter']) assert.ok(all.includes(marker), marker);
});

test('exercises read sensibly without JavaScript', () => {
  const ch4 = visibleText(pageByFile.get('chapters/chapter-04.html'));
  assert.ok(ch4.includes('$140,000') && ch4.includes('$40,000'), 'the worked example is written out');
  const ch9 = pageByFile.get('chapters/chapter-09.html');
  assert.equal((ch9.match(/class="sorter-item"/g) || []).length, 10, 'all ten items are in the page');
});

test('threads and timeline pages carry every thread and every dated moment', () => {
  const t = pageByFile.get('threads.html');
  for (const th of threads) assert.ok(t.includes(`id="${th.id}"`) && t.includes(`data-thread-link="${th.id}"`), th.id);
  const tl = pageByFile.get('timeline.html');
  for (const m of moments.filter((x) => x.period)) assert.ok(tl.includes(`id="m-${m.id}"`), m.id);
  assert.ok(!tl.includes('id="m-intro-question"'), 'undated points stay off the timeline');
});

test('text uses curly quotes throughout', () => {
  for (const [file, html] of pageByFile) {
    const text = visibleText(html);
    assert.ok(!/['"]/.test(text), `${file}: straight quote in visible text near "${(/.{0,25}['"].{0,25}/.exec(text) || [''])[0]}"`);
  }
});

// --- repository hygiene --------------------------------------------------------------------

test('the book itself is not in the repository', () => {
  const files = walk(repo).map((f) => path.relative(repo, f));
  const suspicious = files.filter((f) => /\.(pdf|epub|mobi|docx?)$/i.test(f) || /book_(raw|layout)|Book_Draft/i.test(f));
  assert.deepEqual(suspicious, []);
});

test('the README says how to run the site, and the commands it names exist', () => {
  const readme = readFileSync(path.join(repo, 'README.md'), 'utf8');
  const pkg = JSON.parse(readFileSync(path.join(repo, 'package.json'), 'utf8'));
  assert.match(readme, /npm start/);
  assert.match(readme, /http:\/\/localhost:4173/);
  assert.match(readFileSync(path.join(repo, 'tools/serve.mjs'), 'utf8'), /\|\| 4173/, 'the default port is the one the README gives');
  for (const m of readme.matchAll(/npm run ([a-z:]+)/g)) assert.ok(pkg.scripts[m[1]], `README mentions "npm run ${m[1]}"`);
  assert.ok(pkg.scripts.start, 'npm start exists');
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), [], 'no dependencies, as the README says');
  assert.deepEqual(Object.keys(pkg.devDependencies ?? {}), []);
});

test('assets the pages need are present', () => {
  for (const f of [
    'assets/css/site.css',
    'assets/js/site.js', 'assets/js/napkin-math.js', 'assets/js/napkins.js', 'assets/js/sorter.js', 'assets/js/threads.js', 'assets/js/timeline.js',
    'assets/fonts/literata-latin-opsz-normal.woff2', 'assets/fonts/literata-latin-wght-italic.woff2', 'assets/fonts/source-sans-3-latin-wght-normal.woff2',
    'assets/fonts/LICENSE-Literata.txt', 'assets/fonts/LICENSE-SourceSans3.txt',
  ]) {
    assert.ok(existsSync(path.join(docs, f)), f);
  }
  const css = readFileSync(path.join(docs, 'assets/css/site.css'), 'utf8');
  for (const m of css.matchAll(/url\("([^"]+)"\)/g)) {
    assert.ok(existsSync(path.join(docs, 'assets/css', m[1])), `site.css refers to ${m[1]}`);
  }
  assert.ok(!/https?:\/\//.test(css), 'the stylesheet loads nothing from other sites');
  // The site is published as it is, already built. This empty file tells GitHub Pages not to run it through Jekyll.
  assert.ok(existsSync(path.join(docs, '.nojekyll')), 'docs/.nojekyll');
});
