/*
 * The arithmetic behind the three worked examples.
 *
 * Pure functions, no DOM. In the browser this is a plain script that defines
 * window.NapkinMath. The tests import the same file, where it defines
 * globalThis.NapkinMath. Each function follows the example as the book sets it up:
 *
 *   borrowing()    chapter 4, pages 32-33   own money + a loan, then the stock moves
 *   lookThrough()  chapter 5, pages 38-39   one company held directly and inside two funds
 *   fees()         chapter 6, pages 43-44   two fee levels compounding for years
 */
(function (root) {
  'use strict';

  /**
   * Chapter 4. An investor puts in `own`, borrows `borrowed`, and buys stock with
   * all of it. The stock then moves by `movePct` percent. Interest and fees are
   * ignored, as in the book.
   *
   * `lenderLinePct` is optional and is NOT from the book: it is a level the reader
   * picks, meaning "the lender may step in when my share of the holdings drops
   * below this".
   */
  function borrowing(input) {
    var own = Number(input.own);
    var borrowed = Number(input.borrowed);
    var movePct = Number(input.movePct);

    var before = own + borrowed; // stock bought
    var after = before * (1 + movePct / 100); // what it is worth after the move
    var equity = after - borrowed; // what is yours once the loan is repaid (can be negative)
    var equityLeft = Math.max(equity, 0);
    var shortfall = Math.max(-equity, 0); // still owed after everything is sold
    var equityChange = equity - own;
    var equityChangePct = own > 0 ? (equityChange / own) * 100 : null;
    var gone = Math.max(before - after, 0); // value that has disappeared
    var multiple = own > 0 ? before / own : null; // how much stock each dollar of yours controls
    var wipeoutMovePct = before > 0 ? -(own / before) * 100 : null; // the fall that takes all of your money
    var withoutLoanAfter = own * (1 + movePct / 100);
    var equitySharePct = after > 0 ? (equity / after) * 100 : null; // your share of the holdings

    var lender = null;
    if (input.lenderLinePct != null && borrowed > 0) {
      var line = Number(input.lenderLinePct);
      // Your share is equity / after. It equals the line when after = borrowed / (1 - line).
      var valueAtLine = borrowed / (1 - line / 100);
      var moveAtLinePct = (valueAtLine / before - 1) * 100;
      lender = {
        linePct: line,
        valueAtLine: valueAtLine,
        moveAtLinePct: moveAtLinePct, // negative means "after a fall of this size"
        belowAtStart: moveAtLinePct >= 0, // the account starts under the line
        crossed: equitySharePct === null ? true : equitySharePct < line,
      };
    }

    return {
      own: own,
      borrowed: borrowed,
      movePct: movePct,
      before: before,
      after: after,
      equity: equity,
      equityLeft: equityLeft,
      shortfall: shortfall,
      equityChange: equityChange,
      equityChangePct: equityChangePct,
      gone: gone,
      multiple: multiple,
      wipeoutMovePct: wipeoutMovePct,
      withoutLoanAfter: withoutLoanAfter,
      equitySharePct: equitySharePct,
      lender: lender,
    };
  }

  /**
   * Chapter 5. `fund1` dollars sit in a fund that has `weight1` percent in Company A,
   * `fund2` dollars in a fund with `weight2` percent, and `direct` dollars are held in
   * Company A's own shares.
   */
  function lookThrough(input) {
    var fund1 = Number(input.fund1);
    var fund2 = Number(input.fund2);
    var direct = Number(input.direct);
    var via1 = (fund1 * Number(input.weight1)) / 100;
    var via2 = (fund2 * Number(input.weight2)) / 100;
    var viaFunds = via1 + via2;
    var total = viaFunds + direct;
    var holdings = fund1 + fund2 + direct; // the three lines on the statement
    return {
      via1: via1,
      via2: via2,
      direct: direct,
      viaFunds: viaFunds,
      total: total,
      rest1: fund1 - via1, // the other companies in fund 1
      rest2: fund2 - via2,
      fund1: fund1,
      fund2: fund2,
      holdings: holdings,
      viaFundsShareOfTotalPct: total > 0 ? (viaFunds / total) * 100 : 0,
      statementPct: holdings > 0 ? (direct / holdings) * 100 : 0, // what the statement suggests
      lookThroughPct: holdings > 0 ? (total / holdings) * 100 : 0, // what you really hold
    };
  }

  /**
   * Chapter 6. Balance after each year, for one fee level.
   *
   * Each year the balance grows by `returnPct`, then the fee is taken as `feePct`
   * percent of the balance. This reproduces the figures the book quotes from the
   * SEC's example ($100,000, 4%, 20 years: about $208,000 at 0.25% and about
   * $179,000 at 1%). Subtracting the fee from the return instead would give
   * $180,611 for the 1% case, which does not match.
   */
  function growth(start, returnPct, feePct, years) {
    var factor = (1 + returnPct / 100) * (1 - feePct / 100);
    var out = [];
    for (var year = 0; year <= years; year++) out.push(start * Math.pow(factor, year));
    return out;
  }

  function fees(input) {
    var start = Number(input.start);
    var returnPct = Number(input.returnPct);
    var years = Math.round(Number(input.years));
    var feeAPct = Number(input.feeAPct);
    var feeBPct = Number(input.feeBPct);
    var a = growth(start, returnPct, feeAPct, years);
    var b = growth(start, returnPct, feeBPct, years);
    var endA = a[years];
    var endB = b[years];
    var cheaper = feeAPct === feeBPct ? null : feeAPct < feeBPct ? 'a' : 'b';
    var endCheap = Math.max(endA, endB);
    var endDear = Math.min(endA, endB);
    return {
      years: years,
      a: a,
      b: b,
      endA: endA,
      endB: endB,
      cheaper: cheaper,
      gap: endCheap - endDear, // dollars the costlier option ends behind
      // The costlier option ends this many percent smaller. With this method the
      // figure depends only on the two fees and the years, not on the return.
      shortfallPct: endCheap > 0 ? (1 - endDear / endCheap) * 100 : 0,
      noFeeEnd: start * Math.pow(1 + returnPct / 100, years),
    };
  }

  root.NapkinMath = { borrowing: borrowing, lookThrough: lookThrough, growth: growth, fees: fees };
})(typeof self !== 'undefined' ? self : globalThis);
