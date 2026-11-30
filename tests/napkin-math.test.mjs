// The worked examples must reproduce the numbers printed in the book.
// If one of these fails, either the arithmetic or the starting values have drifted.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import '../docs/assets/js/napkin-math.js';
import { napkins } from '../content/exercises.mjs';

const M = globalThis.NapkinMath;
const close = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${expected}, got ${actual}`);

// --- Chapter 4, pages 32-33 --------------------------------------------------------

test('borrowing: the book\'s napkin ($100,000 own, $100,000 borrowed, a 30% fall)', () => {
  const r = M.borrowing({ own: 100000, borrowed: 100000, movePct: -30 });
  assert.equal(r.before, 200000, 'buys $200,000 of stock');
  assert.equal(r.after, 140000, 'holdings are worth $140,000');
  assert.equal(r.borrowed, 100000, 'the loan is still $100,000');
  assert.equal(r.equity, 40000, 'own money has shrunk to $40,000');
  close(r.equityChangePct, -60); // a 30% fall has taken 60% of what he put in
  assert.equal(r.gone, 60000);
  assert.equal(r.lender, null, 'no lender line unless the reader adds one');
});

test('borrowing: the starting values on the page are the book\'s', () => {
  assert.deepEqual(napkins.borrowing.defaults, { own: 100000, borrowed: 100000, move: -30 });
});

test('borrowing: a rise is magnified exactly as a fall is', () => {
  const r = M.borrowing({ own: 100000, borrowed: 100000, movePct: 30 });
  assert.equal(r.equity, 160000);
  close(r.equityChangePct, 60);
  assert.equal(r.gone, 0);
});

test('borrowing: with nothing borrowed, your money moves as the market does', () => {
  const r = M.borrowing({ own: 100000, borrowed: 0, movePct: -30 });
  close(r.equityChangePct, -30);
  assert.equal(r.equity, 70000);
  close(r.wipeoutMovePct, -100);
});

test('borrowing: a 50% fall takes all of the book\'s $100,000 (the "things to try" claim)', () => {
  const r = M.borrowing({ own: 100000, borrowed: 100000, movePct: -50 });
  assert.equal(r.equity, 0);
  close(r.wipeoutMovePct, -50);
  assert.equal(r.shortfall, 0);
});

test('borrowing: past the wipe-out point there is a shortfall still owed', () => {
  const r = M.borrowing({ own: 100000, borrowed: 200000, movePct: -50 });
  assert.equal(r.after, 150000);
  assert.equal(r.equity, -50000);
  assert.equal(r.equityLeft, 0);
  assert.equal(r.shortfall, 50000);
  assert.equal(r.gone, 150000);
});

test('borrowing: the optional lender line', () => {
  const at30 = M.borrowing({ own: 100000, borrowed: 100000, movePct: -30, lenderLinePct: 30 });
  close(at30.lender.moveAtLinePct, -(1 - 100000 / (200000 * 0.7)) * 100, 1e-9); // about -28.57%
  close(at30.equitySharePct, (40000 / 140000) * 100);
  assert.equal(at30.lender.crossed, true, 'a 30% fall is past a 30% line');

  const at20 = M.borrowing({ own: 100000, borrowed: 100000, movePct: -20, lenderLinePct: 30 });
  assert.equal(at20.lender.crossed, false);

  const thin = M.borrowing({ own: 10000, borrowed: 190000, movePct: 0, lenderLinePct: 30 });
  assert.equal(thin.lender.belowAtStart, true, 'a 5% share starts below a 30% line');

  const none = M.borrowing({ own: 100000, borrowed: 0, movePct: -30, lenderLinePct: 30 });
  assert.equal(none.lender, null, 'no loan, no lender');
});

// --- Chapter 5, pages 38-39 --------------------------------------------------------

test('look-through: the book\'s three doors ($1,600 + $500 + $3,000 = $5,100)', () => {
  const r = M.lookThrough({ fund1: 20000, weight1: 8, fund2: 10000, weight2: 5, direct: 3000 });
  assert.equal(r.via1, 1600);
  assert.equal(r.via2, 500);
  assert.equal(r.direct, 3000);
  assert.equal(r.total, 5100);
  assert.equal(r.rest1, 18400);
  assert.equal(r.rest2, 9500);
});

test('look-through: the starting values on the page are the book\'s', () => {
  assert.deepEqual(napkins['look-through'].defaults, { fund1: 20000, weight1: 8, fund2: 10000, weight2: 5, direct: 3000 });
});

test('look-through: shares of the three holdings, and the "about two fifths" claim', () => {
  const r = M.lookThrough({ fund1: 20000, weight1: 8, fund2: 10000, weight2: 5, direct: 3000 });
  close(r.statementPct, (3000 / 33000) * 100); // 9.1%
  close(r.lookThroughPct, (5100 / 33000) * 100); // 15.5%
  assert.ok(r.viaFundsShareOfTotalPct > 38 && r.viaFundsShareOfTotalPct < 43, 'about two fifths arrives through funds');
});

test('look-through: funds that hold none of the company add nothing', () => {
  const r = M.lookThrough({ fund1: 20000, weight1: 0, fund2: 10000, weight2: 0, direct: 3000 });
  assert.equal(r.total, 3000);
  assert.equal(r.viaFunds, 0);
});

test('look-through: Worksheet C\'s example ($10,000 at 5% is $500)', () => {
  const r = M.lookThrough({ fund1: 10000, weight1: 5, fund2: 0, weight2: 0, direct: 0 });
  assert.equal(r.via1, 500);
});

// --- Chapter 6, pages 43-44 --------------------------------------------------------

test('fees: the SEC example as the book quotes it', () => {
  const r = M.fees({ start: 100000, returnPct: 4, years: 20, feeAPct: 0.25, feeBPct: 1 });
  assert.equal(Math.round(r.endA), 208413);
  assert.equal(Math.round(r.endB), 179213);
  assert.equal(Math.round(r.gap), 29200);
  // The book says "about $208,000", "about $179,000" and "close to $29,000".
  assert.equal(Math.round(r.endA / 1000), 208);
  assert.equal(Math.round(r.endB / 1000), 179);
  assert.equal(Math.round(r.gap / 1000), 29);
  assert.equal(r.cheaper, 'a');
});

test('fees: the starting values on the page are the book\'s', () => {
  assert.deepEqual(napkins.fees.defaults, { start: 100000, ret: 4, years: 20, feeLow: 0.25, feeHigh: 1 });
});

test('fees: one balance per year, starting from the starting amount', () => {
  const r = M.fees({ start: 100000, returnPct: 4, years: 20, feeAPct: 0.25, feeBPct: 1 });
  assert.equal(r.a.length, 21);
  assert.equal(r.b.length, 21);
  assert.equal(r.a[0], 100000);
  assert.equal(r.b[0], 100000);
  for (let i = 1; i <= 20; i++) assert.ok(r.a[i] > r.b[i], `the cheaper option is ahead in year ${i}`);
});

test('fees: equal fees leave no gap', () => {
  const r = M.fees({ start: 100000, returnPct: 4, years: 20, feeAPct: 1, feeBPct: 1 });
  assert.equal(r.gap, 0);
  assert.equal(r.cheaper, null);
  assert.equal(r.shortfallPct, 0);
});

test('fees: the order of the two fees does not matter', () => {
  const x = M.fees({ start: 100000, returnPct: 4, years: 20, feeAPct: 0.25, feeBPct: 1 });
  const y = M.fees({ start: 100000, returnPct: 4, years: 20, feeAPct: 1, feeBPct: 0.25 });
  close(x.gap, y.gap);
  assert.equal(y.cheaper, 'b');
});

test('fees: "things to try" claims hold', () => {
  const twenty = M.fees({ start: 100000, returnPct: 4, years: 20, feeAPct: 0.25, feeBPct: 1 });
  const forty = M.fees({ start: 100000, returnPct: 4, years: 40, feeAPct: 0.25, feeBPct: 1 });
  const ratio = forty.gap / twenty.gap;
  assert.ok(ratio > 3.5 && ratio < 4, `doubling the years makes the gap almost four times as large (got ${ratio.toFixed(2)})`);

  // The percentage shortfall depends on the fees and the years, not on the return.
  const low = M.fees({ start: 100000, returnPct: 2, years: 20, feeAPct: 0.25, feeBPct: 1 });
  const high = M.fees({ start: 100000, returnPct: 8, years: 20, feeAPct: 0.25, feeBPct: 1 });
  close(low.shortfallPct, high.shortfallPct, 1e-9);
  close(twenty.shortfallPct, (1 - Math.pow(0.99 / 0.9975, 20)) * 100, 1e-9);
  assert.notEqual(Math.round(low.gap), Math.round(high.gap), 'the dollar gap does move with the return');
});

test('fees: the text on the page quotes the figures the arithmetic produces', () => {
  assert.match(napkins.fees.method, /\$208,413/);
  assert.match(napkins.fees.method, /\$179,213/);
});
