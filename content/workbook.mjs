// The Reader Workbook (pages 93-101) and the Notes and Source Register (pages 103-105).
//
// These say briefly what each part is for, in the guide's own words. They are kept
// short on purpose: to use a worksheet or read a principle in full, go to the book. `explicit` holds cross-references the book itself makes;
// `from` lists chapters this guide thinks the worksheet grows out of.

export const workbook = {
  title: 'A Wealth-by-Subtraction Plan',
  pages: [93, 101],
  intro: [
    'The story is followed by seven worksheets. They exist to sharpen decisions and do not grade your finances, and the book expects different readers to need different ones.',
    "It repeats Mary's lesson at the start: taking away can be overdone too.",
  ],
};

export const worksheets = [
  {
    id: 'A',
    title: 'Define the job of the portfolio',
    pages: [93, 94],
    asks: 'Start from what the money is for. You set out your time horizon, the bills ahead and your reserves, and separate willingness to sit through a fall from the financial ability to do so.',
    from: ['chapter-01', 'chapter-04', 'chapter-11'],
    explicit: [
      { to: 'chapter-04', text: "The worksheet points to John's household solvency map as one way to do this." },
    ],
  },
  {
    id: 'B',
    title: 'Due-diligence capacity',
    pages: [94, 94],
    asks: 'One record per individual stock: what you own, why, and what would prove you wrong. Then a test of capacity. If two holdings published big news on one afternoon, could you review both?',
    from: ['chapter-02', 'chapter-09'],
    explicit: [
      { to: 'chapter-09', text: 'It reminds you to keep filing alerts switched on for every stock you own, and points to chapter 9 for what happens without them.' },
    ],
  },
  {
    id: 'C',
    title: 'The portfolio X-ray',
    pages: [95, 96],
    asks: 'For each company, add what you hold directly to your share of it inside every fund, as a percentage of the whole portfolio. The worksheet also gives a simple measure of overlap between two funds.',
    from: ['chapter-05'],
    explicit: [],
  },
  {
    id: 'D',
    title: 'Historical testing without self-deception',
    pages: [96, 97],
    asks: 'Rules for testing a portfolio against history without fooling yourself. Chief among them: write the question and fix the method before you look at any results, and do not invent data you cannot get.',
    from: ['chapter-05'],
    explicit: [
      { to: 'chapter-05', text: 'Chapter 5 sends readers here by name for the careful version of the test John wanted to run.' },
      { to: 'chapter-05', text: "The worksheet in turn points back to John's two scenarios as the model for an analysis in words." },
    ],
  },
  {
    id: 'E',
    title: 'Decision memo before a purchase',
    pages: [97, 98],
    asks: 'A memo to write before buying: the job the investment will do, the conditions for success, the ways it could fail, and what would make you think again. Anything too hard to assess stays on the watchlist.',
    from: ['chapter-03', 'chapter-07'],
    explicit: [],
  },
  {
    id: 'F',
    title: 'A sell or trim memo',
    pages: [98, 98],
    asks: 'The selling counterpart. You bring the facts up to date, argue both for holding and for selling as honestly as you can, record the decision and set a review date.',
    from: ['chapter-10'],
    explicit: [],
  },
  {
    id: 'G',
    title: 'Remove one habit at a time',
    pages: [98, 99],
    asks: 'One change a month. You note the old habit, the new one, and what could go wrong because of it, then judge the change by how you work and not by a month of returns.',
    from: ['chapter-07', 'chapter-09', 'chapter-12'],
    explicit: [],
  },
];

// "The five mistakes, as questions to keep" (page 99), as five short prompts.
export const fiveQuestions = {
  pages: [99, 99],
  intro: 'The workbook turns the five mistakes into questions to ask before an impulse purchase.',
  questions: [
    { chapter: 4, text: 'Could this borrowing force a sale?' },
    { chapter: 5, text: 'Do I already carry this risk?' },
    { chapter: 6, text: 'What does this cost buy me?' },
    { chapter: 7, text: 'Can I write down the reason?' },
    { chapter: 8, text: "Is this envy, or someone else's plan?" },
  ],
  outro: 'They are warnings, not bans. Buying, selling and doing nothing can each be the sound answer.',
};

// "Twelve principles John kept" (pages 99-101), each reduced to a one-line gist.
// The book lists twelve principles and has twelve chapters. It does not say they are
// paired, but they line up one for one in order, so this guide shows each principle
// on its chapter's page.
export const principles = {
  pages: [99, 101],
  intro: 'The workbook closes with twelve principles. The book does not say so, but they line up with the twelve chapters in order, so this guide pairs them. Each is given here as a one-line gist. The full wording is in the book.',
  items: [
    { n: 1, page: 99, text: 'A forecast says what might happen. A plan says what you will do. You need the plan.' },
    { n: 2, page: 99, text: 'Owning a stock is continuing work, and attention is scarce.' },
    { n: 3, page: 100, text: '"Too hard" is a legitimate answer, and a missed winner does not make it wrong.' },
    { n: 4, page: 100, text: 'Financing that makes waiting impossible can spoil a sound idea.' },
    { n: 5, page: 100, text: 'Diversification is about what the holdings are exposed to, not how many there are.' },
    { n: 6, page: 100, text: 'Costs can be known in advance, which is rare in investing. Compare like with like.' },
    { n: 7, page: 100, text: 'The news arrives daily. Trades need a reason, and a deliberate hold is a decision.' },
    { n: 8, page: 100, text: 'A style is a repeatable process, not a label, and strategies built for other lives may not fit yours.' },
    { n: 9, page: 101, text: 'Keep the information that informs a decision. Being selective is not the same as switching everything off.' },
    { n: 10, page: 101, text: 'Sell on facts, valuation, exposure or need, never on a price move or on loyalty to an old decision.' },
    { n: 11, page: 101, text: 'A careful portfolio can lose and a risky one can win. The aim is to keep the ability to choose.' },
    { n: 12, page: 101, text: 'Money serves the life. Too little risk is a risk as well.' },
  ],
};

// Notes and Source Register (pages 103-105) -------------------------------------------
// URLs are the ones printed in the book's notes, except where `linkNote` says otherwise.
export const sources = {
  pages: [103, 105],
  intro: [
    'The book keeps fiction and fact apart. Where the story leans on real research, a regulator or a published fund figure, a numbered note gives the source. There are eight.',
    'The register adds that the two futures have not been tested against market data, and that fees and guidance change.',
  ],
  linkCheck: 'Links were checked when this guide was built. Pages move, so if one fails, search for the title.',
  notes: [
    {
      n: 1,
      page: 103,
      cites: 'Nassim Nicholas Taleb, *Antifragile: Things That Gain from Disorder* (2012), in particular the part on *via negativa*.',
      supports: "The idea of improving by removing what harms. The five mistakes are this book's application, not Taleb's.",
      usedIn: ['introduction', 'chapter-01'],
      links: [
        { label: "Publisher's page for Antifragile", url: 'https://www.penguinrandomhouse.com/books/176227/antifragile-by-nassim-nicholas-taleb/hardcover/' },
      ],
    },
    {
      n: 2,
      page: 103,
      cites: 'Warren Buffett and Charlie Munger on selectivity: the "too hard" category discussed at the 2007 Berkshire Hathaway annual meeting, and the twenty-slot punch card, usually attributed to a talk Buffett gave at the University of Notre Dame in 1991.',
      supports: 'The punch card and the "too hard" pile, which the book paraphrases.',
      usedIn: ['chapter-03'],
      links: [
        { label: 'Transcript of the 2007 Berkshire Hathaway meeting', url: 'https://www.good-investing.net/berkshire-hathaway-annual-meeting/transcripts/2007-transcript/' },
      ],
    },
    {
      n: 3,
      page: 104,
      cites: 'FINRA, the Financial Industry Regulatory Authority: its guidance for investors on buying with margin and on forced sales.',
      supports: "Mary's point that a broker can sell securities in a margin account without warning. The napkin sum itself is invented.",
      usedIn: ['chapter-04'],
      links: [
        { label: 'FINRA: Brokerage accounts, including margin', url: 'https://www.finra.org/investors/investing/investment-accounts/brokerage-accounts' },
      ],
      linkNote: "The address printed in the draft (finra.org/investors/investing/investment-products/stocks/purchasing-stock-margin) did not load when this guide was built. The link above goes to FINRA's current page covering margin accounts.",
    },
    {
      n: 4,
      page: 104,
      cites: 'U.S. Securities and Exchange Commission, "Asset Allocation and Diversification" (Investor.gov).',
      supports: "The regulator's plain account of diversification, which it says is no guarantee against loss.",
      usedIn: ['chapter-05'],
      links: [
        { label: 'Investor.gov: Asset Allocation and Diversification', url: 'https://www.investor.gov/introduction-investing/getting-started/asset-allocation' },
      ],
    },
    {
      n: 5,
      page: 104,
      cites: 'U.S. Securities and Exchange Commission, Investor Bulletin: "How Fees and Expenses Affect Your Investment Portfolio".',
      supports: 'The twenty-year fee comparison in chapter 6.',
      usedIn: ['chapter-06'],
      links: [
        { label: 'Investor.gov: How Fees and Expenses Affect Your Investment Portfolio', url: 'https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/updated' },
      ],
    },
    {
      n: 6,
      page: 104,
      cites: 'Vanguard fund information for VOO, and Invesco fund information for QQQM and QQQ.',
      supports: 'The fund pages John saves. The figures date from 2026, so check current prospectuses.',
      usedIn: ['chapter-06'],
      links: [
        { label: 'Vanguard: VOO profile', url: 'https://investor.vanguard.com/investment-products/etfs/profile/voo' },
        { label: 'Invesco: exchange-traded funds', url: 'https://www.invesco.com/us/en/financial-products/etfs.html' },
      ],
    },
    {
      n: 7,
      page: 105,
      cites: 'Brad M. Barber and Terrance Odean, "Trading Is Hazardous to Your Wealth: The Common Stock Investment Performance of Individual Investors", *Journal of Finance* 55 (2000): 773–806.',
      supports: 'The study of household trading Mary sends John. One sample from the 1990s, not a forecast for today.',
      usedIn: ['chapter-07'],
      links: [
        { label: 'The paper, by DOI', url: 'https://doi.org/10.1111/0022-1082.00226' },
      ],
    },
    {
      n: 8,
      page: 105,
      cites: "Steve Jobs answering developers' questions at the close of Apple's 1997 Worldwide Developers Conference, where he talks about focus.",
      supports: "The clip John watches. Applying Jobs's point about focus to an investor's attention is the book's own analogy.",
      usedIn: ['chapter-09'],
      links: [
        { label: 'Video archive listing for the 1997 WWDC closing chat', url: 'https://allaboutstevejobs.com/videos/misc/wwdc_1997_closing_chat' },
      ],
    },
  ],
};
