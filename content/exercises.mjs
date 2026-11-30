// Copy for the interactive exercises.
//
// The arithmetic lives in docs/assets/js/napkin-math.js and is unit-tested.
// The starting numbers below are the book's. Change them and the tests in
// tests/napkin-math.test.mjs will tell you if the page no longer matches the book.

export const napkins = {
  // --- Chapter 4 ------------------------------------------------------------------
  borrowing: {
    id: 'borrowing',
    chapter: 'chapter-04',
    pages: [32, 33],
    title: 'Borrowed money, on a napkin',
    lead: "Mary's made-up case from the Saturday at Halden's. The starting numbers are the book's. Interest and fees are left out, as they are there.",
    defaults: { own: 100000, borrowed: 100000, move: -30 },
    learn: 'What this shows: a loan does not change what the market does. It changes how much of the result lands on your own money, and it stays the same size whatever happens.',
    notice: [
      'Slide the market move from −30% to +30%. With the book\'s amounts the loan doubles the gain exactly as it doubled the loss, which is why borrowing looks brilliant while prices rise. The chapter makes that point near its end (page 35).',
      'Set the borrowed amount to zero. Your money now moves exactly as the market does, and nobody else has a claim on the shares.',
      'Keep the book\'s numbers and push the fall to −50%. That is the point at which your $100,000 is gone and the lender is still owed $100,000.',
    ],
    lenderTitle: "Add a lender's line",
    lenderText:
      'The book gives no figure for when a broker may step in, and its Notes say the napkin sum is not any broker\'s maintenance requirement. To see how the idea works, pick a level yourself. This number is yours. It is not the book\'s and it is not a rule.',
    fallback:
      'With the book\'s numbers: $100,000 of your own plus $100,000 borrowed buys $200,000 of stock. After a 30% fall the stock is worth $140,000 and the debt is unchanged at $100,000, which leaves $40,000 of your money. The market fell 30% and you lost 60%.',
  },

  // --- Chapter 5 ------------------------------------------------------------------
  'look-through': {
    id: 'look-through',
    chapter: 'chapter-05',
    pages: [38, 39],
    title: 'Three doors into one company',
    lead: "Mary's count of how much of Company A you own when you hold it directly and inside two funds. The starting numbers are the book's.",
    defaults: { fund1: 20000, weight1: 8, fund2: 10000, weight2: 5, direct: 3000 },
    learn: 'What this shows: the line on your statement is only one of the routes by which a company reaches you. Exposure has to be added up across all of them.',
    notice: [
      'With the book\'s numbers the statement shows $3,000 of Company A. Counting every door it is $5,100, and about two fifths of that arrives through the funds.',
      'Raise a fund\'s weight in Company A and the total rises although you bought nothing. Funds change what they hold, which is why John notes the date of each holdings file (page 39).',
      'Most of each fund is still other companies. The point is not that a fund is Company A. It is to count each piece once.',
    ],
    fallback:
      'With the book\'s numbers: $20,000 in a fund that is 8% Company A is $1,600. $10,000 in a fund that is 5% Company A is $500. Add the $3,000 held directly and your real stake in Company A is $5,100. The statement shows only the $3,000.',
  },

  // --- Chapter 6 ------------------------------------------------------------------
  fees: {
    id: 'fees',
    chapter: 'chapter-06',
    pages: [43, 46],
    title: "John's fee calculator",
    lead: 'The SEC example Mary shows John, rebuilt the way he builds his own: four inputs, and a second fee to compare. The starting numbers are the book\'s.',
    defaults: { start: 100000, ret: 4, years: 20, feeLow: 0.25, feeHigh: 1 },
    learn: 'What this shows: a fee is taken from the balance every year, so it also removes everything that money would have gone on to earn. The gap widens faster than time passes.',
    method:
      'How it is calculated: each year the balance grows by the return, then the fee is taken as a percentage of the balance. With the book\'s inputs this gives $208,413 and $179,213, which round to the "about $208,000" and "about $179,000" the chapter quotes. No taxes, trading costs or new contributions are included.',
    notice: [
      'Change only the years, from 20 to 40. Twice the time makes the gap almost four times as large.',
      'Change only the return. The dollar gap moves, but the costlier portfolio always ends the same percentage smaller. In this simple model the damage depends on the fees and the years and not on the market, which is Mary\'s point that you can read a fee schedule today (page 46).',
      'Set the two fees equal and the gap closes. The chapter\'s own caution applies: this isolates one effect and does not show that the cheaper fund always wins (page 44).',
    ],
    fallback:
      'With the book\'s numbers: $100,000 earning 4% annually before fees ends, after 20 years, at about $208,000 if the fee is 0.25% a year and about $179,000 if it is 1%. The difference is roughly $29,000.',
  },
};

// --- Chapter 9: signal or noise --------------------------------------------------------
// Every item is something that happens to John in the book, and every verdict is
// what the book has him conclude or do. `answer` is 'review' (could change a
// decision) or 'note' (does not call for a response).

export const sorter = {
  id: 'signal',
  chapter: 'chapter-09',
  pages: [66, 66],
  title: 'Could this change a decision?',
  lead: "Mary's test for information, tried on ten things that reach John in the course of the book. For each one, decide whether it deserves a review or only a note.",
  learn:
    'What this shows: the test is not whether something is dramatic or dull. It is whether it bears on a decision you actually face. And an item that passes earns a review, which is not the same as a trade.',
  choices: {
    review: 'Could change a decision',
    note: 'Does not call for a response',
  },
  items: [
    {
      id: 'analyst-repeat',
      text: 'An analyst repeats a bullish forecast for a company you own. The note contains no new evidence.',
      answer: 'note',
      verdict: 'Interesting at most. When John and Mary go through a week of saved items, this is one that leaves his view of the business where it was.',
      chapter: 'chapter-09',
      pages: [66, 66],
    },
    {
      id: 'debt-sooner',
      text: 'A regulatory filing confirms that some of the company\'s debt will come due sooner than expected.',
      answer: 'review',
      verdict: 'One of only two items from that week that could change his view. It bears directly on how the company is financed.',
      chapter: 'chapter-09',
      pages: [66, 66],
    },
    {
      id: 'price-move',
      text: 'The share price moves sharply for a few days.',
      answer: 'note',
      verdict: 'By itself a short-term move calls for no response. Price starts to matter when it sits far from your estimate of value, which is a question chapter 10 takes up separately.',
      chapter: 'chapter-09',
      pages: [66, 66],
    },
    {
      id: 'government',
      text: 'The government announces something that could really change the company\'s costs.',
      answer: 'review',
      verdict: 'The other item from that week that could change his view. Public news does count when it reaches the economics of a holding.',
      chapter: 'chapter-09',
      pages: [66, 66],
    },
    {
      id: 'upgrade',
      text: 'An analyst upgrades a company you own and publishes a new price target. The arguments are ones you have already weighed.',
      answer: 'note',
      verdict: 'Week two of John\'s experiment. The target was new and the business was not. He wrote the view down and left the position alone.',
      chapter: 'chapter-07',
      pages: [52, 52],
    },
    {
      id: 'new-borrowing',
      text: 'A company you own takes on new debt, enough to change its cash needs for years.',
      answer: 'review',
      verdict: 'Week three. John read the filing itself, revised his worst case and acted, because the economics had changed.',
      chapter: 'chapter-07',
      pages: [52, 52],
    },
    {
      id: 'nervous',
      text: 'The market looks nervous today.',
      answer: 'note',
      verdict: 'John once sold a stock for exactly this reason, then paid more to buy the same stock back within weeks. Nothing he knew about the company\'s cash flow had changed.',
      chapter: 'chapter-07',
      pages: [50, 50],
    },
    {
      id: 'screenshot',
      text: 'A friend sends a screenshot: a stock you decided not to buy is up eleven percent.',
      answer: 'note',
      verdict: 'Northpoint. The price had moved and John\'s understanding of the company had not, so his questions were still unanswered.',
      chapter: 'chapter-03',
      pages: [28, 28],
    },
    {
      id: 'acquisition',
      text: 'A company you own announces a large acquisition, paid for mostly with new debt.',
      answer: 'review',
      verdict: 'Harbor Tools, and the filing John missed for eighteen days. He did not yet know if the deal was good. He did know he no longer owned the company he thought he owned.',
      chapter: 'chapter-09',
      pages: [68, 68],
    },
    {
      id: 'bad-quarter',
      text: 'A company you own reports a disappointing quarter.',
      answer: 'review',
      verdict: 'John checked it against his memo, found a delayed contract and unchanged long-term economics, and held. Passing the test earns a review. It does not dictate a sale.',
      chapter: 'chapter-10',
      pages: [75, 75],
    },
  ],
};
