// End-to-end checks in a real browser: chapter navigation and every interaction.
//
// These need Playwright, which is not installed by default (the site itself has
// no dependencies). To run them:
//
//   npm install --no-save playwright
//   npx playwright install chromium
//   npm run test:browser
//
// Without Playwright the tests are skipped, not failed.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createStaticServer } from '../../tools/serve.mjs';
import { chapters } from '../../content/chapters.mjs';
import { threads } from '../../content/threads.mjs';
import { moments } from '../../content/moments.mjs';
import { home } from '../../content/book.mjs';
import { smart } from '../../templates/helpers.mjs';

const require = createRequire(import.meta.url);
let chromium = null;
try {
  ({ chromium } = require('playwright'));
} catch {
  // Playwright is optional.
}
const skip = chromium ? false : 'Playwright is not installed (see the top of this file)';

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs');
let server;
let browser;
let base;
const problems = []; // console errors and failed requests, across every test

before(async () => {
  if (skip) return;
  server = createStaticServer(docs);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});

after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
});

async function open(urlPath, viewport = { width: 1280, height: 900 }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${urlPath}: console error: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${urlPath}: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${urlPath}: HTTP ${r.status()} for ${r.url()}`); });
  await page.goto(base + urlPath, { waitUntil: 'load' });
  return { page, context };
}

/** Set a range input the way a person would: change its value and fire the input event. */
async function setSlider(scope, name, value) {
  await scope.locator(`input[data-input="${name}"]`).evaluate((el, v) => {
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}
const out = (scope, name) => scope.locator(`[data-out="${name}"]`).innerText();
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

// --- chapter navigation ------------------------------------------------------------------

test('contents: every chapter opens from the home page', { skip }, async () => {
  const { page, context } = await open('/index.html');
  for (const c of chapters) {
    await page.goto(`${base}/index.html`);
    await page.locator(`#contents a.toc-title[href="chapters/${c.id}.html"]`).click();
    await page.waitForURL(`**/chapters/${c.id}.html`);
    assert.equal(await page.locator('h1').innerText(), smart(c.title), c.id);
  }
  await context.close();
});

test('next and previous walk the whole book in order, both ways', { skip }, async () => {
  const { page, context } = await open(`/chapters/${chapters[0].id}.html`);
  for (let i = 1; i < chapters.length; i++) {
    await page.locator('.pager a[rel="next"]').click();
    await page.waitForURL(`**/chapters/${chapters[i].id}.html`);
  }
  assert.equal(await page.locator('.pager a[rel="next"]').count(), 0, 'the epilogue is the last chapter page');
  for (let i = chapters.length - 2; i >= 0; i--) {
    await page.locator('.pager a[rel="prev"]').click();
    await page.waitForURL(`**/chapters/${chapters[i].id}.html`);
  }
  await context.close();
});

test('the Chapters menu opens, jumps to a chapter, and closes on Escape', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-02.html');
  const menu = page.locator('details[data-menu]');
  assert.equal(await menu.getAttribute('open'), null);
  await menu.locator('summary').click();
  assert.notEqual(await menu.getAttribute('open'), null);
  assert.equal(await menu.locator('a[aria-current="page"]').innerText().then((t) => t.includes('Collect Them All?')), true);
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('open'), null, 'Escape closes it');
  await menu.locator('summary').click();
  await menu.locator('a[href="../chapters/chapter-09.html"]').click();
  await page.waitForURL('**/chapters/chapter-09.html');
  assert.match(await page.locator('h1').innerText(), /Signal, Noise/);
  await context.close();
});

test('a chapter links to the chapters it connects with and to its threads', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-04.html');
  await page.locator('.conn-list a[href="../chapters/chapter-11.html"]').click();
  await page.waitForURL('**/chapters/chapter-11.html');
  await page.goBack();
  await page.locator('.chips a[href="../threads.html#forced"]').click();
  await page.waitForURL('**/threads.html#forced');
  assert.equal(await page.locator('[data-thread]:visible').count(), 1);
  assert.equal(await page.locator('[data-thread]:visible').getAttribute('id'), 'forced');
  await context.close();
});

// --- chapter 4: borrowing --------------------------------------------------------------------

test('borrowing napkin: starts on the book\'s numbers and responds to each control', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-04.html');
  const n = page.locator('[data-napkin="borrowing"]');
  await n.locator('[data-out="says"]').waitFor();

  assert.equal(await out(n, 'equity-change'), '−60%');
  assert.equal(await out(n, 'equity-left'), '$40,000');
  assert.equal(await out(n, 'loan'), '$100,000');
  assert.equal(await out(n, 'wipeout'), '50%');
  assert.match(await out(n, 'says'), /30% fall.*60% of your own money.*\$40,000.*\$100,000/s);
  assert.equal(await n.locator('[data-reset]').isDisabled(), true, 'nothing to reset yet');
  assert.match(await n.locator('.state-text').innerText(), /book’s numbers/);

  await setSlider(n, 'move', 30);
  assert.equal(await out(n, 'equity-change'), '+60%');
  assert.equal(await out(n, 'equity-left'), '$160,000');
  assert.equal(await n.locator('[data-reset]').isDisabled(), false);
  assert.match(await n.locator('.state-text').innerText(), /changed/);

  await setSlider(n, 'move', -30);
  await setSlider(n, 'borrowed', 0);
  assert.equal(await out(n, 'equity-change'), '−30%', 'no loan: your money moves as the market does');
  assert.equal(await out(n, 'wipeout'), '100%');

  await setSlider(n, 'borrowed', 200000);
  await setSlider(n, 'move', -50);
  assert.match(await out(n, 'says'), /takes all of your \$100,000 and leaves \$50,000 of the loan unpaid/);
  assert.equal(await out(n, 'equity-left'), '$0');

  await n.locator('[data-reset]').click();
  assert.equal(await out(n, 'equity-change'), '−60%');
  assert.equal(await n.locator('[data-reset]').isDisabled(), true);
  await context.close();
});

test('borrowing napkin: the optional lender line', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-04.html');
  const n = page.locator('[data-napkin="borrowing"]');
  assert.equal(await n.locator('[data-out="lender"]').count(), 0, 'off by default: it is not in the book');
  await n.locator('input[data-input="lender"]').check();
  assert.match(await out(n, 'lender'), /drop below 30% once the stock had fallen about 28\.6%/);
  assert.match(await out(n, 'lender'), /past that point/);
  await setSlider(n, 'move', -20);
  assert.match(await out(n, 'lender'), /still above the line/);
  await context.close();
});

test('borrowing napkin: bars, table view and keyboard access', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-04.html');
  const n = page.locator('[data-napkin="borrowing"]');
  assert.equal(await n.locator('.bar-row').count(), 2);
  assert.equal(await n.locator('.bar-row').nth(0).locator('.bar-seg.seg-gone').count(), 0, 'nothing is lost before the move');
  assert.equal(await n.locator('.bar-row').nth(1).locator('.bar-seg.seg-gone').count(), 1, 'the lost $60,000 is drawn');
  const labels = await n.locator('.bar-seg').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  assert.ok(labels.some((l) => /Gone: \$60,000/.test(l)));
  await n.locator('.bar-seg.seg-gone').focus();
  assert.match(await n.locator('.tip').innerText(), /Gone: \$60,000/);
  await n.locator('.table-view summary').click();
  assert.match(await n.locator('.table-view table').innerText(), /Your own money\s+\$100,000\s+\$40,000/);
  assert.deepEqual(await n.locator('.table-view thead th').allInnerTexts(), ['Item', 'Before', 'After the move'], 'every column has a heading');
  assert.equal(await n.locator('.table-scroll').getAttribute('tabindex'), '0', 'the table box can be reached and scrolled from the keyboard');
  // the table stays open, with new numbers, when an input changes
  await setSlider(n, 'move', -10);
  assert.equal(await n.locator('.table-view').getAttribute('open') !== null, true, 'still open after a change');
  assert.match(await n.locator('.table-view table').innerText(), /Your own money\s+\$100,000\s+\$80,000/);
  await setSlider(n, 'move', -30);
  // sliders are real inputs: arrow keys move them
  await n.locator('input[data-input="move"]').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await n.locator('input[data-input="move"]').inputValue(), '-29');
  assert.equal(await n.locator('input[data-input="move"]').getAttribute('aria-valuetext'), '−29%');
  await context.close();
});

// --- chapter 5: look-through -------------------------------------------------------------------

test('look-through napkin: the three doors add up, and change with the inputs', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-05.html');
  const n = page.locator('[data-napkin="look-through"]');
  await n.locator('[data-out="says"]').waitFor();
  assert.equal(await out(n, 'total'), '$5,100');
  assert.match(await out(n, 'says'), /shows \$3,000 of Company A.*you own \$5,100/s);
  assert.equal(await out(n, 'statement-pct'), '9.1%');
  assert.equal(await out(n, 'look-through-pct'), '15.5%');
  assert.equal(await n.locator('.sum').getAttribute('aria-label'), '$1,600 through the first fund, plus $500 through the second fund, plus $3,000 held directly, equals $5,100');

  await setSlider(n, 'weight1', 0);
  assert.equal(await out(n, 'total'), '$3,500');
  await setSlider(n, 'weight2', 0);
  assert.equal(await out(n, 'total'), '$3,000');
  assert.match(await out(n, 'says'), /Neither fund holds Company A/);

  await n.locator('[data-reset]').click();
  assert.equal(await out(n, 'total'), '$5,100');
  await context.close();
});

// --- chapter 6: fees -------------------------------------------------------------------------------

test('fee napkin: reproduces the book, then follows the inputs', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-06.html');
  const n = page.locator('[data-napkin="fees"]');
  await n.locator('.chart svg').waitFor();
  assert.equal(await out(n, 'gap'), '$29,200');
  assert.equal(await out(n, 'end-a'), '$208,413');
  assert.equal(await out(n, 'end-b'), '$179,213');
  assert.match(await out(n, 'says'), /After 20 years, the 1\.00% fee leaves \$29,200 less than the 0\.25% fee/);

  await setSlider(n, 'years', 40);
  assert.equal(await out(n, 'gap'), '$113,185');
  await setSlider(n, 'years', 20);
  await setSlider(n, 'feeB', 0.25);
  assert.equal(await out(n, 'gap'), '$0');
  assert.match(await out(n, 'says'), /There is no gap/);

  await n.locator('[data-reset]').click();
  assert.equal(await out(n, 'gap'), '$29,200');
  await context.close();
});

test('fee napkin: the chart can be read by pointer, by keyboard and as a table', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-06.html');
  const n = page.locator('[data-napkin="fees"]');
  const chart = n.locator('.chart svg');
  await chart.waitFor();
  assert.equal(await chart.locator('path').count(), 2, 'two lines');
  assert.equal(await n.locator('.legend li').count(), 2, 'a legend for two series');

  await chart.focus();
  assert.match(await n.locator('.tip').innerText(), /After 20 years[\s\S]*\$208,413[\s\S]*\$179,213[\s\S]*\$29,200\s+apart/);
  await page.keyboard.press('Home');
  assert.match(await n.locator('.tip').innerText(), /At the start[\s\S]*\$100,000/);
  await page.keyboard.press('ArrowRight');
  assert.match(await n.locator('.tip').innerText(), /After 1 year/);

  const box = await chart.boundingBox();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5);
  assert.match(await n.locator('.tip').innerText(), /After \d+ years/);

  await n.locator('.table-view summary').click();
  assert.equal(await n.locator('.table-view tbody tr').count(), 21, 'start plus twenty years');
  assert.match(await n.locator('.table-view tbody tr').last().innerText(), /Year 20\s+\$208,413\s+\$179,213\s+\$29,200/);
  await context.close();
});

// --- chapter 9: signal or noise ------------------------------------------------------------------------

test('signal exercise: ten items, feedback from the book, a score, and the full list', { skip }, async () => {
  const { page, context } = await open('/chapters/chapter-09.html');
  const s = page.locator('[data-sorter]');
  await s.locator('.quiz-item').waitFor();
  assert.equal(await s.locator('.sorter-list').isVisible(), false, 'the plain list is folded away');

  const answers = await s.locator('.sorter-item').evaluateAll((els) => els.map((e) => e.getAttribute('data-answer')));
  assert.equal(answers.length, 10);
  for (let i = 0; i < answers.length; i++) {
    assert.equal(await s.locator('.quiz-progress').innerText(), `Item ${i + 1} of 10`);
    // answer the first three the book's way and the rest the other way
    const pick = i < 3 ? answers[i] : answers[i] === 'review' ? 'note' : 'review';
    await s.locator(`.quiz-choice[data-choice="${pick}"]`).click();
    assert.equal(await s.locator('.quiz-call').innerText(), i < 3 ? 'You and the book agree.' : 'The book goes the other way.');
    assert.ok((await s.locator('.quiz-verdict').innerText()).length > 40, 'the book’s verdict is shown');
    assert.equal(await s.locator('.quiz-choice').first().isDisabled(), true);
    await s.locator('.quiz-next').click();
  }
  assert.match(await s.locator('.quiz-end').innerText(), /You matched the book on 3 of 10\./);

  await s.getByRole('button', { name: /Show all ten/ }).click();
  assert.equal(await s.locator('.sorter-list').isVisible(), true);
  assert.equal(await s.locator('.sorter-item:visible').count(), 10);
  await s.getByRole('button', { name: 'Back to the exercise' }).click();
  assert.equal(await s.locator('.quiz-progress').innerText(), 'Item 1 of 10');
  await context.close();
});

// --- threads ---------------------------------------------------------------------------------------------

test('threads: one thread at a time, kept in the address bar', { skip }, async () => {
  const { page, context } = await open('/threads.html');
  assert.equal(await page.locator('[data-thread]').count(), threads.length);
  assert.equal(await page.locator('[data-thread]:visible').count(), 1);
  assert.equal(await page.locator('[data-thread]:visible').getAttribute('id'), threads[0].id, 'starts on the first thread');

  for (const t of threads) {
    await page.locator(`[data-thread-link="${t.id}"]`).click();
    assert.equal(new URL(page.url()).hash, `#${t.id}`);
    assert.equal(await page.locator('[data-thread]:visible').count(), 1);
    assert.equal(await page.locator('[data-thread]:visible').getAttribute('id'), t.id);
    assert.equal(await page.locator(`[data-thread-link="${t.id}"]`).getAttribute('aria-current'), 'true');
    assert.equal(await page.locator(`#${t.id} .spine-moment`).count(), t.moments.length, `${t.id}: every moment is listed`);
  }
  assert.equal(await page.locator('.picker-link[aria-current="true"]').count(), 1);

  await page.goBack();
  assert.equal(await page.locator('[data-thread]:visible').getAttribute('id'), threads[threads.length - 2].id, 'Back returns to the previous thread');
  await context.close();
});

test('threads: a link straight to a thread opens that thread, and its chapters link out', { skip }, async () => {
  const { page, context } = await open('/threads.html#harbor');
  assert.equal(await page.locator('[data-thread]:visible').getAttribute('id'), 'harbor');
  assert.match(await page.locator('#harbor .spine').innerText(), /Eighteen days late on Harbor Tools/);
  assert.ok((await page.locator('#harbor .spine-gap').count()) >= 1, 'chapters off the thread are marked');
  await page.locator('#harbor .spine-chapter h3 a[href="chapters/chapter-10.html"]').click();
  await page.waitForURL('**/chapters/chapter-10.html');
  await context.close();
});

// --- timeline --------------------------------------------------------------------------------------------------

test('timeline: filter by person', { skip }, async () => {
  const { page, context } = await open('/timeline.html');
  const dated = moments.filter((m) => m.period);
  assert.equal(await page.locator('[data-moment]:visible').count(), dated.length);

  await page.locator('[data-filter="ray"]').click();
  const withRay = dated.filter((m) => m.people.includes('ray')).length;
  assert.equal(await page.locator('[data-moment]:visible').count(), withRay);
  assert.equal(await page.locator('[data-filter="ray"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('[data-filter="all"]').getAttribute('aria-pressed'), 'false');

  await page.locator('[data-filter="lena"]').click();
  assert.equal(await page.locator('[data-moment]:visible').count(), dated.filter((m) => m.people.includes('lena')).length);
  assert.ok((await page.locator('.period-empty').count()) >= 1, 'empty stretches say so');

  await page.locator('[data-filter="all"]').click();
  assert.equal(await page.locator('[data-moment]:visible').count(), dated.length);
  assert.equal(await page.locator('.period-empty').count(), 0);
  await context.close();
});

test('timeline: trace what led to a moment and what followed from it', { skip }, async () => {
  const { page, context } = await open('/timeline.html');
  await page.locator('[data-trace="harbor-missed"]').click();

  assert.equal(await page.locator('[data-timeline]').getAttribute('class').then((c) => c.includes('is-tracing')), true);
  assert.equal(await page.locator('#m-harbor-missed').getAttribute('class').then((c) => c.includes('trace-self')), true);
  const causes = await page.locator('.moment.trace-cause').evaluateAll((els) => els.map((e) => e.getAttribute('data-moment')));
  const effects = await page.locator('.moment.trace-effect').evaluateAll((els) => els.map((e) => e.getAttribute('data-moment')));
  for (const id of ['over-subtract', 'three-bins', 'cancel-two', 'harbor-look']) assert.ok(causes.includes(id), `cause: ${id}`);
  for (const id of ['rebuild', 'harbor-wait', 'harbor-sell']) assert.ok(effects.includes(id), `effect: ${id}`);
  assert.ok(!effects.includes('ray-call') && !causes.includes('ray-call'), 'unrelated moments stay out');
  assert.match(await page.locator('[data-trace-status]').innerText(), /Tracing Eighteen days late on Harbor Tools: \d+ earlier moments led to it, and 3 later moments followed from it\./);
  assert.equal(await page.locator('[data-trace="harbor-missed"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#m-ray-call .moment-text').isVisible(), false, 'moments outside the chain fold to their titles');
  assert.equal(await page.locator('#m-harbor-sell .moment-text').isVisible(), true);

  await page.getByRole('button', { name: 'Show all moments' }).click();
  assert.equal(await page.locator('.moment.trace-on').count(), 0);
  assert.equal(await page.locator('#m-ray-call .moment-text').isVisible(), true);
  assert.equal(await page.locator('[data-trace-status]').innerText(), '');
  await context.close();
});

test('timeline: tracing switches off again, and a filter ends it', { skip }, async () => {
  const { page, context } = await open('/timeline.html');
  const button = page.locator('[data-trace="napkin"]');
  await button.click();
  assert.equal(await button.locator('[data-trace-label]').innerText(), 'Stop tracing');
  assert.ok((await page.locator('.moment.trace-on').count()) > 1);
  await button.click();
  assert.equal(await page.locator('.moment.trace-on').count(), 0, 'pressing it again stops the trace');
  assert.equal(await button.getAttribute('aria-pressed'), 'false');

  await button.click();
  await page.locator('[data-filter="mary"]').click();
  assert.equal(await page.locator('.moment.trace-on').count(), 0, 'choosing a person ends the trace');
  assert.equal(await page.locator('[data-trace-status]').innerText(), '');

  // and tracing from inside a filtered view shows everyone again, so no link in the chain is hidden
  await page.locator('[data-trace="mary-2008"]').click();
  assert.equal(await page.locator('[data-filter="all"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('[data-moment]:visible').count(), moments.filter((m) => m.period).length);
  await context.close();
});

test('timeline: "led to" links jump to the later moment, even one the filter is hiding', { skip }, async () => {
  const byId = new Map(moments.map((m) => [m.id, m]));
  // a moment with Ray in it that leads to a moment without him
  const from = moments.find((m) => m.period && m.people.includes('ray') && m.leadsTo.some((id) => !byId.get(id).people.includes('ray')));
  assert.ok(from, 'the content has such a pair');
  const to = from.leadsTo.find((id) => !byId.get(id).people.includes('ray'));

  const { page, context } = await open('/timeline.html');
  await page.locator('[data-filter="ray"]').click();
  assert.equal(await page.locator(`#m-${to}`).isVisible(), false, 'hidden by the filter');
  await page.locator(`#m-${from.id} .moment-leads a[href="#m-${to}"]`).click();
  assert.equal(new URL(page.url()).hash, `#m-${to}`);
  assert.equal(await page.locator(`#m-${to}`).isVisible(), true, 'the link shows everyone again');
  assert.equal(await page.locator('[data-filter="all"]').getAttribute('aria-pressed'), 'true');
  await page.waitForFunction((id) => {
    const r = document.getElementById(id).getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }, `m-${to}`);
  await context.close();
});

test('timeline: the bar that stays at the top never covers what you came for', { skip }, async () => {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    const { page, context } = await open('/timeline.html', viewport);
    const clearOfBar = (selector) => page.waitForFunction((sel) => {
      const bar = document.querySelector('[data-timeline-controls]').getBoundingClientRect();
      const el = document.querySelector(sel).getBoundingClientRect();
      return bar.top === 0 && el.top >= bar.bottom && el.top < window.innerHeight;
    }, selector, { timeout: 5000 });

    // jumping to a later moment lands it below the bar
    const link = page.locator('#m-first-coffee .moment-leads a').first();
    const target = await link.getAttribute('href');
    await link.click();
    await clearOfBar(target);

    // tracing makes the bar taller, and the heading that sticks beneath it moves down with it
    await page.locator('[data-trace="harbor-missed"]').click();
    await clearOfBar('#m-harbor-missed h3');
    if (viewport.width > 1000) await clearOfBar('#period-first-autumn .period-head h2');
    const bar = await page.locator('[data-timeline-controls]').boundingBox();
    assert.ok(bar.height < viewport.height * 0.2, `${viewport.width}px: the bar takes ${Math.round(bar.height)}px of a ${viewport.height}px screen`);
    await context.close();
  }
});

// --- the rest of the guide ------------------------------------------------------------------------------------

test('home: the ledger and the four ways to explore lead where they say', { skip }, async () => {
  const { page, context } = await open('/index.html');
  assert.equal(await page.locator('.ledger-row').count(), home.ledger.length + 1, 'five removals and one thing put back');
  await page.waitForFunction(() => document.querySelector('[data-ledger]').classList.contains('is-struck'));
  for (const row of home.ledger) {
    const link = page.locator(`.ledger-row:not(.ledger-row-plus) a[href="chapters/chapter-0${row.chapter}.html"]`);
    assert.equal(await link.count(), 1, `ledger links to chapter ${row.chapter}`);
  }
  assert.equal(await page.locator('.ledger-row-plus a').count(), home.ledgerPlus.chapters.length);
  await page.locator('.ledger-row a[href="chapters/chapter-06.html"]').click();
  await page.waitForURL('**/chapters/chapter-06.html');
  assert.match(await page.locator('.mistake').innerText(), /Mistake Three/);

  for (const e of home.explore) {
    await page.goto(`${base}/index.html`);
    await page.locator(`.explore-title[href="${e.href}"]`).click();
    await page.waitForURL(`**/${e.href}`);
    assert.equal(await page.locator('h1').count(), 1);
  }

  await page.goto(`${base}/index.html`);
  await page.getByRole('link', { name: 'See the contents' }).click();
  assert.equal(new URL(page.url()).hash, '#contents');
  await context.close();
});

test('a chapter leads to its worksheets, its sources and its principle', { skip }, async () => {
  const onScreen = (id) => page.waitForFunction((x) => {
    const r = document.getElementById(x).getBoundingClientRect();
    return r.top >= -1 && r.top < window.innerHeight;
  }, id);
  const { page, context } = await open('/chapters/chapter-06.html');
  await page.locator('.margin-links a[href="../sources.html#note-5"]').click();
  await page.waitForURL('**/sources.html#note-5');
  await onScreen('note-5');
  assert.ok((await page.locator('#note-5 a[href="chapters/chapter-06.html"]').count()) >= 1, 'the note links back to the chapter');

  await page.goto(`${base}/chapters/chapter-05.html`);
  await page.locator('.margin-links a[href="../workbook.html#worksheet-c"]').click();
  await page.waitForURL('**/workbook.html#worksheet-c');
  await onScreen('worksheet-c');
  assert.match(await page.locator('#worksheet-c').innerText(), /Worksheet C/);
  assert.ok((await page.locator('#worksheet-c a[href="chapters/chapter-05.html"]').count()) >= 1, 'the worksheet links back to the chapter');

  await page.goto(`${base}/chapters/chapter-08.html`);
  await page.locator('a[href="../workbook.html#principles"]').first().click();
  await page.waitForURL('**/workbook.html#principles');
  assert.equal(await page.locator('#principles li[id^="principle-"]').count(), 12);
  await context.close();
});

test('the try page gathers all four exercises, and each one works there too', { skip }, async () => {
  const { page, context } = await open('/try.html');
  assert.equal(await page.locator('[data-napkin]').count(), 3);
  assert.equal(await page.locator('[data-sorter]').count(), 1);
  await page.locator('[data-napkin="fees"] .chart svg').waitFor();
  assert.equal(await out(page.locator('[data-napkin="borrowing"]'), 'equity-change'), '−60%');
  assert.equal(await out(page.locator('[data-napkin="look-through"]'), 'total'), '$5,100');
  assert.equal(await out(page.locator('[data-napkin="fees"]'), 'gap'), '$29,200');
  // changing one exercise leaves the others alone
  await setSlider(page.locator('[data-napkin="borrowing"]'), 'move', 10);
  assert.equal(await out(page.locator('[data-napkin="borrowing"]'), 'equity-change'), '+20%');
  assert.equal(await out(page.locator('[data-napkin="fees"]'), 'gap'), '$29,200');
  await page.locator('[data-sorter] .quiz-choice').first().click();
  assert.equal(await page.locator('[data-sorter] .quiz-verdict').count(), 1);
  await context.close();
});

test('without JavaScript everything can still be read', { skip }, async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto(`${base}/threads.html`);
  assert.equal(await page.locator('[data-thread]:visible').count(), threads.length, 'every thread is on the page');

  await page.goto(`${base}/timeline.html`);
  assert.equal(await page.locator('[data-moment]:visible').count(), moments.filter((m) => m.period).length);
  assert.equal(await page.locator('[data-timeline-controls]').isVisible(), false, 'controls that need scripts stay out of the way');
  assert.equal(await page.locator('[data-trace]:visible').count(), 0);

  await page.goto(`${base}/chapters/chapter-04.html`);
  assert.match(await page.locator('[data-napkin="borrowing"] [data-napkin-body]').innerText(), /\$100,000/);
  assert.match(await page.locator('[data-napkin="borrowing"] [data-napkin-body]').innerText(), /60%/);

  await page.goto(`${base}/chapters/chapter-09.html`);
  assert.equal(await page.locator('.sorter-item:visible').count(), 10, 'all ten items and the book’s answers are listed');

  await page.goto(`${base}/chapters/chapter-02.html`);
  await page.locator('details[data-menu] summary').click();
  await page.locator('details[data-menu] a[href="../chapters/chapter-03.html"]').click();
  await page.waitForURL('**/chapters/chapter-03.html');
  await context.close();
});

// --- phones ---------------------------------------------------------------------------------------------------------

test('phone width: no page scrolls sideways', { skip }, async () => {
  const phone = { width: 360, height: 740 };
  const paths = ['/index.html', '/threads.html', '/timeline.html', '/try.html', '/workbook.html', '/sources.html', '/whos-who.html', '/about.html',
    ...chapters.map((c) => `/chapters/${c.id}.html`)];
  const { page, context } = await open(paths[0], phone);
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: 'load' });
    assert.equal(await noSidewaysScroll(page), true, `${p} is wider than a 360px screen`);
  }
  await context.close();
});

test('phone width: menu, thread picker and exercises all work', { skip }, async () => {
  const phone = { width: 390, height: 844 };
  const { page, context } = await open('/threads.html', phone);

  // the picker folds into a button
  const toggle = page.locator('[data-picker-toggle]');
  assert.equal(await toggle.isVisible(), true);
  assert.equal(await page.locator('.picker-groups').isVisible(), false);
  assert.match(await toggle.innerText(), new RegExp(threads[0].short.replace(/'/g, '’')));
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await page.locator('[data-thread-link="kitchen"]').click();
  assert.equal(await page.locator('.picker-groups').isVisible(), false, 'choosing folds it again');
  assert.equal(await page.locator('[data-thread]:visible').getAttribute('id'), 'kitchen');
  assert.match(await toggle.innerText(), /The kitchen/);

  // chapters menu: longer than the screen, so the page scrolls to reach the end of it
  await page.locator('details[data-menu] summary').click();
  const panel = page.locator('details[data-menu] .menu-panel');
  assert.equal(await panel.evaluate((el) => el.scrollHeight <= el.clientHeight + 1), true, 'the panel does not scroll inside itself');
  await page.locator('details[data-menu] .menu-foot a').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('details[data-menu] .menu-foot a').isVisible(), true);
  await page.locator('details[data-menu] a[href="chapters/chapter-06.html"]').click();
  await page.waitForURL('**/chapters/chapter-06.html');

  // the result sentence sits above the sliders and stays in view while they are used
  const n = page.locator('[data-napkin="fees"]');
  await n.locator('.chart svg').waitFor();
  const says = n.locator('[data-out="says"]');
  const firstSlider = n.locator('input[data-input="start"]');
  assert.ok((await says.boundingBox()).y < (await firstSlider.boundingBox()).y, 'sentence comes first on a phone');
  await n.locator('input[data-input="feeB"]').scrollIntoViewIfNeeded();
  await setSlider(n, 'feeB', 2);
  const box = await says.boundingBox();
  assert.ok(box.y >= -1 && box.y < 200, `sentence stays near the top of the screen (y=${box.y})`);
  assert.match(await says.innerText(), /2\.00% fee/);
  assert.equal(await noSidewaysScroll(page), true);
  await context.close();
});

// --- everything ------------------------------------------------------------------------------------------------------

test('every page loads cleanly: no console errors, no missing files', { skip }, async () => {
  const paths = ['/index.html', '/threads.html', '/timeline.html', '/try.html', '/workbook.html', '/sources.html', '/whos-who.html', '/about.html',
    ...chapters.map((c) => `/chapters/${c.id}.html`)];
  const { page, context } = await open(paths[0]);
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: 'load' });
    assert.equal(await page.locator('h1').count(), 1, `${p}: one h1`);
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, ''));
    });
    assert.ok(fonts.includes('Literata') && fonts.includes('Source Sans 3'), `${p}: fonts loaded (${fonts.join(', ')})`);
  }
  await context.close();
  assert.deepEqual(problems, []);
});
