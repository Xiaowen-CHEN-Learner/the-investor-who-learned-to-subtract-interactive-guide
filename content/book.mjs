// Facts about the book and the copy for the home, who's-who and about pages.
//
// Everything in /content is a paraphrase written for this guide. Nothing here is
// quoted from the book except titles and the names it gives things.
//
// Inline markup understood by the build (see templates/helpers.mjs):
//   *text*            emphasis (book titles, a stressed word)
//   {ch:4}            link to chapter 4, labeled "chapter 4"
//   {ch:4|any label}  link to chapter 4 with your own label
//   {ch:intro}  {ch:epilogue}
//   {ws:C}            link to Worksheet C on the workbook page
//   {note:3}          link to Note 3 on the sources page
//   {thread:forced|label}   link to a thread on the threads page
// Straight quotes are turned into curly ones by the build.

export const book = {
  title: 'The Investor Who Learned to Subtract',
  subtitle: 'Two Futures, Five Mistakes, and the Art of Investing with Less Noise',
  tagline: 'A financial parable about John and Mary',
  author: 'Michael Cheah',
  edition: 'First edition, 2026',
  copyright: '© 2026 Michael Cheah',
  guideName: "A reader's guide",
  pageNote:
    'Page numbers follow the 106-page draft this guide was built from, labeled "First edition, 2026". They may shift in other printings. Chapter and section names will not.',
};

export const parts = [
  {
    id: 'one',
    label: 'Part One',
    title: 'The Diagnosis',
    chapters: [1, 2, 3],
    summary:
      "John's trouble is not a shortage of information. Over several coffees Mary shows him that he owns forty-seven positions he mostly can't explain, chases a dozen urgent ideas a month, and has never said what the money is for.",
  },
  {
    id: 'two',
    label: 'Part Two',
    title: 'Five Mistakes',
    chapters: [4, 5, 6, 7, 8],
    summary:
      'One chapter for each mistake, and each is fixed by taking something away: a loan that can force a sale, one bet under several names, fees that buy nothing, trades made for no reason, and envy. The part ends with a warning drawn from Mary\'s own history. Subtraction can be overdone.',
  },
  {
    id: 'three',
    label: 'Part Three',
    title: 'Two Futures',
    chapters: [9, 10, 11, 12],
    summary:
      'John overdoes it himself, learns how to decide when to sell, and then watches one market fall land on him and on his friend Ray in the same week. Only one of them is forced to sell. The book closes three years after it began.',
  },
];

// Home page -------------------------------------------------------------------

export const home = {
  lede: "A reader's guide to Michael Cheah's parable about an investor, a doctor, and the things he stopped doing.",
  overview: [
    "John subscribes to fifteen newsletters, owns forty-seven positions, and can't tell whether five years of study have made him a better investor. Mary, a friend and a family doctor, won't tell him what to buy. She asks what he could remove.",
    "Over three years of coffees he gives up five habits, learns from Mary's own past that cutting can go too far, and sees the future he avoided happen to someone he knows. It is a parable and not a system. Nobody in it finds a formula.",
  ],
  // The hero ledger: the book's five mistakes (its own names for them), what removing
  // each one gave John (paraphrasing his recap in chapter 12, pages 86-87), and the
  // one thing the book insists must not be removed.
  ledgerTitle: 'What John takes away, and what he gets for it',
  ledger: [
    { sign: 'minus', removed: 'Borrowing that can force a sale', gained: 'No lender gets to pick his sell date.', chapter: 4 },
    { sign: 'minus', removed: 'Concentration in disguise', gained: 'He can see what he is really exposed to.', chapter: 5 },
    { sign: 'minus', removed: 'Costs that buy nothing', gained: 'Less of the return leaks away.', chapter: 6 },
    { sign: 'minus', removed: 'Activity without a reason', gained: 'Activity stops passing for progress.', chapter: 7 },
    { sign: 'minus', removed: 'Envy and borrowed strategies', gained: "His plan stops taking its cue from someone else's good year.", chapter: 8 },
  ],
  ledgerPlus: {
    kept: 'What had to go back',
    text: "Company filings he switched off by mistake, and enough invested to grow. Mary once cut so much that she sat in cash for four years. The book's rule is fit, not less.",
    chapters: [8, 9],
  },
  guideNote:
    'This guide is written in its own words. It explains each chapter, points to a scene worth rereading, and shows how the chapters connect. It does not reproduce the book, and the page references are there to send you back to it.',
  explore: [
    {
      href: 'threads.html',
      title: 'Follow a thread',
      text: 'Pick an idea, a holding or a person and see every chapter that builds on it, from the margin loan to the kitchen.',
    },
    {
      href: 'timeline.html',
      title: 'Walk the timeline',
      text: 'Three years of story in order, with Mary\'s 2008 in its proper place. Choose any moment to trace what led to it and what it caused.',
    },
    {
      href: 'try.html',
      title: 'Try the numbers',
      text: "The book's three worked examples with the assumptions left adjustable, and a signal-or-noise exercise built from John's own inbox.",
    },
    {
      href: 'workbook.html',
      title: 'Open the workbook',
      text: 'The seven worksheets, the five warning questions and the twelve principles, each tied back to the chapter it grows from.',
    },
  ],
};

// Who's who ---------------------------------------------------------------------

export const cast = {
  intro:
    'The book names its people sparingly and never says how Lena and Emma are related to John, so two descriptions below are this guide\'s reading and say so. Everyone here is fictional, as are the four companies. The real figures at the end are influences the book credits, not characters.',
  people: [
    {
      name: 'John',
      role: 'The investor',
      text: "Enjoys markets, follows everything, acts fast. His job depends on his firm's clients, and they depend on the economy, which matters in {ch:4}. The book is his three-year education.",
      first: 1,
    },
    {
      name: 'Mary',
      role: 'A family doctor, and his friend',
      text: 'Comes to the first coffee straight from an overnight shift, hospital lanyard still on. She teaches by asking, borrows her method from the clinic, and has been wrong about markets in two opposite ways. Her story is held back until {ch:8}.',
      first: 1,
    },
    {
      name: 'Ray Castellano',
      role: "John's old colleague",
      text: 'The source of the Veltrix tip, the Northpoint tip and the margin account. Owns a fund built to move three times as fast as an index. He is right, loudly, for most of the book. The introduction\'s promise that John will watch someone live the other future is about him.',
      first: 1,
    },
    {
      name: 'Lena',
      role: "Shares John's home and its bills",
      text: "The book never calls her his wife, but she reads as his wife or partner. She asks the plainest questions in the story: whether the money for the kitchen is sitting in the brokerage account, and whether Emma's fees are safe. In {ch:4} she adds the two obligations John forgot.",
      first: 1,
    },
    {
      name: 'Emma',
      role: 'About to start university',
      text: 'Her tuition is due about two years after the story opens, and it is the clearest example of money that must not be at risk. The book implies she is John and Lena\'s daughter without saying so. By {ch:12} she is asking John about a stock her roommate likes.',
      first: 1,
    },
  ],
  companies: [
    {
      name: 'Veltrix',
      text: 'Makes components for data centers. Bought the morning after Ray pitched it at dinner. It opens the book by falling eighteen percent.',
      thread: 'veltrix',
    },
    {
      name: 'Northpoint Systems',
      text: 'A company with a huge market and economics John cannot work out. He passes; it soars; Ray borrows against it.',
      thread: 'northpoint',
    },
    {
      name: 'Harbor Tools',
      text: 'An industrial equipment maker John has followed for years. The book uses it to show how to own one company properly, including how to miss its news and how to sell it.',
      thread: 'harbor',
    },
    {
      name: 'River Cloud',
      text: 'A software company that nearly doubles and becomes his largest single holding, which is its own kind of problem. See {ch:10}.',
      thread: null,
    },
  ],
  places: [
    {
      name: "Halden's Café",
      text: "Where John and Mary meet, and one of the few places she can get him to put his phone face down. The first and last conversations of the book happen here, three years apart, and its napkins are where the sums get done.",
    },
    {
      name: 'The kitchen',
      text: 'Stripped to its pipes on the story\'s first page, finished by September, and the setting for the last page. It has a thread of its own: {thread:kitchen|the kitchen}.',
    },
  ],
  influences: [
    { name: 'Nassim Nicholas Taleb', text: 'His discussion of *via negativa*, improving by removing what harms, is the idea behind the book. The five mistakes are the author\'s application of it, not Taleb\'s list. {note:1}' },
    { name: 'Warren Buffett and Charlie Munger', text: 'The punch card of twenty lifetime decisions and the "too hard" pile, both in {ch:3}. {note:2}' },
    { name: 'Brad Barber and Terrance Odean', text: 'Authors of the study of household trading that Mary sends John in {ch:7}. {note:7}' },
    { name: 'Steve Jobs', text: 'A 1997 talk about focus meaning saying no, which John applies to his attention in {ch:9}. The analogy is the book\'s. {note:8}' },
  ],
};

// About ---------------------------------------------------------------------------

export const about = {
  what: [
    'This site is a study companion to *The Investor Who Learned to Subtract* by Michael Cheah. It is meant for someone reading the book for the first time who wants the main ideas laid out, a way into each chapter, and a view of how the chapters depend on one another.',
    'Every summary here is a short paraphrase written for the guide. The summaries are not the author\'s words, and they leave out most of what makes the book worth reading: the conversations. Where a summary and the book disagree, trust the book.',
  ],
  howToUse: [
    'Start with the contents on the home page and read a chapter guide before or after the chapter itself. Each chapter guide runs in the same order: the idea in plain language, one scene to look for, what John changes, the matching principle from the workbook, and how the chapter connects to the rest.',
    'When a detail seems to come from nowhere, use the threads page. The book plants things early, such as the kitchen money in chapter 1 or Mary\'s remark that she will explain "another day", and collects on them many chapters later.',
    'The worked examples on the numbers page use the book\'s own figures as their starting point. Change one input at a time, which is how John builds his fee calculator in chapter 6.',
  ],
  references: [
    'References give the chapter and the page, like this: chapter 4, pages 32–33. The chapter is the reliable part.',
  ],
  limits: [
    "The timeline's order follows the book's own time cues (\"two weeks later\", \"by November\", \"eighteen months after\"). The book gives almost no calendar dates, so where a moment's position is this guide's reading, the page says so.",
    'The cause-and-effect links on the timeline and the pairing of the twelve principles with the twelve chapters are this guide\'s reading of the book. The book does not state them as such.',
    'The three worked examples let you move numbers the book holds fixed. The arithmetic is the book\'s; results for other inputs are simple extensions of it and are labeled as hypothetical.',
  ],
  disclaimer: [
    'The book describes itself as a work of fiction written for education. Its people and its four companies are made up.',
    'Nothing on this site is advice about your own investments, taxes or legal position, and nothing here suggests buying or selling anything. All investing carries risk, and you can lose money. Fees and other figures quoted from the book may be out of date.',
  ],
  rights: [
    'The book is © 2026 Michael Cheah, all rights reserved. This guide does not include the book or reproduce passages from it.',
  ],
};
