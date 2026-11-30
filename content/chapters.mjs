// One entry per chapter page: the introduction, chapters 1-12 and the epilogue.
//
// Every entry has the same parts, because every chapter page shows the same parts:
//   gist         one line for the table of contents
//   idea         the chapter's central idea or development, in plain language
//   also         (optional) a second point worth knowing, with its own page reference
//   scene        one specific example or passage to look for
//   changes      what John does differently by the end of the chapter
//   principle    number of the workbook principle this guide pairs with the chapter
//   connections  how the chapter ties to others, each with a reason
//   lab          (optional) the interactive exercise shown on the page
//   worksheets   workbook worksheets that grow from this chapter
//   notes        numbered notes from the book's Notes and Source Register
//
// Pages are [first, last] in the draft the guide was built from.
// All of this is paraphrase. Keep it that way when editing: describe, don't quote.
// Keep it short too. A chapter guide (idea, also, scene and changes together) should be
// about a fifth of the length of its chapter, and the tests fail above 30%.

export const chapters = [
  // -----------------------------------------------------------------------------
  {
    id: 'introduction',
    kind: 'front',
    number: null,
    title: 'The Question Under the Question',
    label: 'Introduction',
    part: null,
    mistake: null,
    pages: [7, 9],
    gist: 'New investors ask what to buy. The book asks what the portfolio is for.',
    idea: [
      'Buying feels like progress, and not buying leaves nothing to show. John likes deciding, follows everything, and treats each alert as a call to act. His knowledge of markets has outgrown his judgment.',
      'Under the question of which stock will win, the introduction finds another: what kind of life is this portfolio meant to pay for? A portfolio that leaves him more exposed and more tied to a screen works against its own purpose.',
    ],
    also: {
      title: 'Before it: A Note to the Reader',
      pages: [5, 5],
      text: "A one-page note sets the ground rules. The people and companies are invented, and the guiding idea, improving by removing what harms, is credited to Nassim Nicholas Taleb. The five mistakes are the author's application of it. {note:1}",
    },
    scene: {
      title: 'The question he cannot answer',
      pages: [7, 8],
      text: 'John can explain inflation and central banks at length. He cannot say what would make him sell something he owns. Keep that gap in mind: {ch:10|chapter 10} exists to close it.',
    },
    changesTitle: 'What the introduction promises',
    changes: [
      { text: 'Five mistakes, one chapter each, every one fixed by taking something away.', pages: [8, 8] },
      { text: 'Two futures, and John gets to see the first one lived by a person he knows.', pages: [8, 8] },
      { text: 'No formula. His questions change instead.', pages: [8, 9] },
    ],
    principle: null,
    connections: [
      { to: 'chapter-01', text: 'Mary asks the underlying question out loud: what is the portfolio for?' },
      { to: 'chapter-04', text: 'The first of the five mistakes. Part Two runs from chapter 4 to chapter 8.' },
      { to: 'chapter-10', text: 'The selling question John cannot answer here finally gets a method.' },
      { to: 'chapter-11', text: 'The two futures arrive in the same week.' },
    ],
    lab: null,
    worksheets: ['A'],
    notes: [1],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-01',
    kind: 'chapter',
    number: 1,
    title: "I Think I'm Going Crazy",
    part: 'one',
    mistake: null,
    pages: [13, 18],
    gist: "A stock drops 18% before breakfast and John can't remember why he owns it.",
    idea: [
      'John is buried in market information and no better for it. He follows everything, subscribes to fifteen newsletters, and finds the expert who predicts a rise as convincing as the one who predicts a crash.',
      'Mary answers as a doctor. A patient on eleven medications who feels dreadful does not need a twelfth. She takes drugs away, one at a time, and the patient often improves. Then she asks what the portfolio is for, and his answers get shorter as her questions get more exact.',
    ],
    also: null,
    scene: {
      title: '5:42 a.m., a Tuesday',
      pages: [13, 14],
      text: 'A notification says Veltrix is down eighteen percent before the open. John, barefoot in a gutted kitchen, cannot remember why he owns it beyond a dinner with Ray. Then Lena asks whether the kitchen money is in that account, and his pause answers for him.',
    },
    changes: [
      { text: 'Starts a notebook with three rules. The money is there for his life, the plan has to hold when he guesses wrong, and nothing stays without a reason.', pages: [18, 18] },
      { text: "Adds Mary's question as a fourth line: before putting anything in, ask what could come out.", pages: [18, 18] },
      { text: 'Next morning he counts his holdings instead of opening the market outlook.', pages: [18, 18] },
    ],
    principle: 1,
    connections: [
      { to: 'chapter-02', text: 'Mary asks to see what he owns. The spreadsheet he brings is the next chapter.' },
      { to: 'chapter-04', text: "The contractor's payment he parked in the brokerage account turns out to be backing a margin loan." },
      { to: 'chapter-08', text: 'Mary says she learned this in markets the hard way and puts off explaining. The explanation comes in chapter 8.' },
      { to: 'chapter-09', text: 'The fifteen newsletters get counted down, with one overshoot.' },
      { to: 'chapter-12', text: 'Same café, same month, three years later. John puts to someone else the question Mary puts to him here.' },
    ],
    lab: null,
    worksheets: ['A'],
    notes: [1],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-02',
    kind: 'chapter',
    number: 2,
    title: 'Collect Them All?',
    part: 'one',
    mistake: null,
    pages: [19, 23],
    gist: 'Forty-seven positions, and almost none he could defend.',
    idea: [
      'John brings a spreadsheet of forty-seven rows with a Conviction column that says High or Very High almost everywhere. Mary finds the same technology bet in six stocks and two funds, and ninety more names on his watchlist.',
      'The argument is that ownership is work. Each individual stock asks its owner to understand the business and keep watching it, and the load grows with every position. An index fund asks for none of that company-by-company judgment. John has mixed the two without pricing the effort of either.',
    ],
    also: null,
    scene: {
      title: 'When would you sell it?',
      pages: [21, 21],
      text: 'They try the method on Veltrix. John describes the industry well and guesses at the company. Then Mary asks when he would sell, and each answer he offers collapses under one follow-up. Buying needs only a good story, he sees. Selling means saying what has changed.',
    },
    changes: [
      { text: 'Sorts his holdings into businesses he can explain, diversified funds, and positions held on a slogan or a tip. The third pile is bigger than he expected, and Veltrix is in it.', pages: [20, 20] },
      { text: 'Writes a one-page case for each stock. The spreadsheet keeps its rows and loses its adjectives.', pages: [23, 23] },
    ],
    principle: 2,
    connections: [
      { to: 'chapter-01', text: "Follows directly from Mary's request at the end of the first coffee: show me what you own." },
      { to: 'chapter-03', text: 'The ninety-name watchlist is dealt with next.' },
      { to: 'chapter-05', text: 'The overlap Mary glimpses here, the same companies held directly and inside funds, gets measured.' },
      { to: 'chapter-10', text: 'The question he fails here, when would you sell, gets a full answer.' },
      { to: 'epilogue', text: 'The last page shows what this spreadsheet turns into.' },
    ],
    lab: null,
    worksheets: ['B'],
    notes: [],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-03',
    kind: 'chapter',
    number: 3,
    title: "The 'Too Hard' File",
    part: 'one',
    mistake: null,
    pages: [25, 28],
    gist: 'Declining is a decision too.',
    idea: [
      'Two weeks later John has twelve "urgent" ideas and has researched three. He fears the rest will get away. Mary\'s answer is that a stock is not a departing train.',
      'She turns Buffett\'s punch card and "too hard" pile into three lists: businesses he understands and can value, businesses worth watching, and businesses that are too hard. Underneath is a confusion between two kinds of loss: money that left his account, and money he imagines he might have made.',
      'She also keeps the punch card from becoming a commandment. What matters is how good each decision is, not how many there are.',
    ],
    also: null,
    scene: {
      title: 'Northpoint, before earnings',
      pages: [25, 28],
      text: 'Ray texts a tip on Northpoint. John has seen a polished presentation about its market and cannot say what the company could earn from it, so he moves it to the watching list. The next week it jumps eleven percent. His questions are still unanswered. Only the price is different.',
    },
    changes: [
      { text: 'For each idea he keeps, writes a price range that would attract him, one that would give him pause, and what he would have to see to think again.', pages: [27, 28] },
      { text: 'With fewer ideas competing, he has time to study Harbor Tools properly when its price drops.', pages: [28, 28] },
    ],
    principle: 3,
    connections: [
      { to: 'chapter-02', text: 'The watchlist from the last chapter is the raw material.' },
      { to: 'chapter-08', text: 'Northpoint keeps rising. At Ray\'s party it tests whether a sound "no" can survive envy.' },
      { to: 'chapter-09', text: 'Harbor Tools, studied calmly here, is the holding whose news John misses.' },
      { to: 'chapter-10', text: 'His one-sentence test of each idea, what would make him think again, grows into the sell memo.' },
      { to: 'chapter-11', text: "Northpoint's fall is where Ray's future turns." },
      { to: 'chapter-12', text: 'John promises to make three lists with Emma.' },
    ],
    lab: null,
    worksheets: ['E'],
    notes: [2],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-04',
    kind: 'chapter',
    number: 4,
    title: 'Borrowed Confidence',
    part: 'two',
    mistake: { ordinal: 'One', name: 'Borrowing That Can Force a Sale' },
    pages: [31, 36],
    gist: 'A loan makes wins and losses bigger, and gives someone else a say in when you sell.',
    idea: [
      'For once John has done the research. What he lacks is cash, so he plans to enlarge the small margin loan Ray talked him into.',
      'Mary has no quarrel with the idea. Her point is about the loan. Borrowing enlarges losses as well as gains, and it gives someone else a say in when the shares are sold: a stock can take years to recover, and a lender can want cash today. She will not turn this into "never borrow". It depends on whether one downturn would hit a person\'s job, savings and portfolio together, and John sees that it would hit his.',
    ],
    also: {
      title: 'Leverage without a margin statement',
      pages: [34, 35],
      text: "Borrowing can also be built into a product. Some funds aim at two or three times an index's daily move, and over longer periods their results can look nothing like that multiple. Ray owns one. It returns in {ch:11}.",
    },
    scene: {
      title: 'The napkin arithmetic',
      pages: [32, 33],
      text: 'A made-up case: $100,000 of your own, $100,000 borrowed, $200,000 of stock. A 30% fall leaves $140,000 of stock and the same $100,000 debt, so 60% of your own money is gone. The sum is easy, Mary says. The hard part is making yourself picture the result beforehand.',
    },
    changes: [
      { text: "Maps the household's finances with Lena, who adds two obligations he had forgotten.", pages: [34, 34] },
      { text: 'Moves the kitchen money to savings, repays most of the loan, and drops the plan to borrow.', pages: [35, 35] },
      { text: 'Adds a spreadsheet column asking who could force a decision on each holding.', pages: [35, 35] },
      { text: 'Six weeks later the stock has risen and he has made less than a borrowed position would have. He concludes that one rising market does not settle the question.', pages: [35, 35] },
    ],
    principle: 4,
    connections: [
      { to: 'chapter-01', text: "The contractor's payment that John parked with his broker in January turns out to be collateral for his bet." },
      { to: 'chapter-06', text: 'The margin loan returns as a cost. Its interest is one of his larger bills.' },
      { to: 'chapter-08', text: 'Mary mentions a margin call of her own in November 2008 and will not discuss it on the phone. Chapter 8 is where she tells it.' },
      { to: 'chapter-11', text: "Ray's margin call, and the reason John is not forced to sell in the same week." },
      { to: 'chapter-12', text: 'John names what removing the loan gave him.' },
    ],
    lab: 'borrowing',
    worksheets: ['A'],
    notes: [3],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-05',
    kind: 'chapter',
    number: 5,
    title: 'The Same Bet in Five Disguises',
    part: 'two',
    mistake: { ordinal: 'Two', name: 'Concentration in Disguise' },
    pages: [37, 41],
    gist: 'Five lines on the statement can be one bet.',
    idea: [
      "Mary asks to look inside John's funds. He shows five lines: three funds, Veltrix, and one of Veltrix's biggest customers. She writes on index cards what each really depends on, and he can name fewer risks than he has tickers.",
      'Diversification is about underlying exposure, not the number of names on a statement. Overlap is not a fault in itself. What matters is knowing you have it, wanting it, and sizing it sensibly. The chapter distrusts shortcuts: no single number certifies a portfolio, and a correlation measured in a calm year says little about a panic.',
    ],
    also: null,
    scene: {
      title: 'Three doors into one company',
      pages: [38, 39],
      text: "Mary's made-up case: $20,000 in a fund that is 8% Company A, $10,000 in one that is 5%, and $3,000 held directly. Counted through every door, the stake in Company A is $5,100, where the statement shows $3,000. John runs the same count on his own holdings that night, and Veltrix comes to almost nine percent of everything he has.",
    },
    changes: [
      { text: 'Sketches two plain scenarios, technology valuations rising or falling hard, to see how much rides on one story.', pages: [40, 40] },
      { text: 'Redefines diversification: arrange things so that no single shock can wreck the whole plan.', pages: [41, 41] },
      { text: 'Sells half his direct Veltrix shares, because the position is too large for a stock he bought on a tip.', pages: [41, 41] },
    ],
    principle: 5,
    connections: [
      { to: 'chapter-02', text: 'Mary first pointed at the duplicated technology bet in the forty-seven-row spreadsheet.' },
      { to: 'chapter-08', text: "Selling half of Veltrix becomes Ray's taunt at the party. The stock has recovered." },
      { to: 'chapter-10', text: 'Position size returns as a reason to trim River Cloud, this time with a written limit.' },
      { to: 'chapter-11', text: "Mary's warning comes true. What seemed spread out in quiet markets drops as one." },
    ],
    lab: 'look-through',
    worksheets: ['C', 'D'],
    notes: [4],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-06',
    kind: 'chapter',
    number: 6,
    title: 'The Invisible Bill',
    part: 'two',
    mistake: { ordinal: 'Three', name: 'Costs That Buy Nothing' },
    pages: [43, 47],
    gist: 'Small percentages, compounded for decades, are large sums.',
    idea: [
      "John can quote a chip company's valuation from memory and cannot say what his investing costs him in a year. The fees on his statements look tiny. Mary changes the time scale from days to decades.",
      'A fee comes out of the pot that would otherwise go on compounding, and unlike a return it can usually be known in advance. The chapter does not say cheapest is best. It says to compare products that do the same job, read the current prospectus, and count trading and tax as well as the headline fee.',
    ],
    also: {
      title: 'Why John writes down the date',
      pages: [45, 45],
      text: 'The chapter shows the method on real fund pages, and John records the day he saved each one. A fee is set by the fund company and can change. {note:6}',
    },
    scene: {
      title: "The SEC's twenty-year example",
      pages: [43, 44],
      text: 'A hypothetical from the Securities and Exchange Commission: $100,000 earning 4% a year before fees for twenty years ends near $208,000 with a 0.25% fee and near $179,000 with a 1% fee. Mary will not let it become a promise. It isolates one effect and proves nothing about which fund will win.',
    },
    changes: [
      { text: 'Finds that margin interest is one of his larger costs.', pages: [45, 45] },
      { text: 'Builds a plain fee calculator and changes one input at a time.', pages: [46, 46] },
      { text: 'Cancels two subscriptions that only repeat what he can read elsewhere. Fifteen become thirteen.', pages: [47, 47] },
    ],
    principle: 6,
    connections: [
      { to: 'chapter-04', text: 'The margin loan shows up again, this time as a line on the bill.' },
      { to: 'chapter-07', text: 'The month of small trades he remembers here is the kind of activity the next chapter audits.' },
      { to: 'chapter-09', text: 'These two cancellations are the first step from fifteen newsletters to two, and the service that earned its fee is the one he keeps.' },
      { to: 'chapter-12', text: 'Three years on, one of the things he can say is that he knows what he pays.' },
    ],
    lab: 'fees',
    worksheets: [],
    notes: [5, 6],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-07',
    kind: 'chapter',
    number: 7,
    title: 'The Busiest Investor in Town',
    part: 'two',
    mistake: { ordinal: 'Four', name: 'Activity Without a Reason' },
    pages: [49, 53],
    gist: 'A trade needs a reason. A written decision to hold is still a decision.',
    idea: [
      'John is proud of how fast he responds. News sends him looking for a cause, and a cause sends him to the order screen, without checking that anything about his original case has changed.',
      'Mary has him annotate three months of trades with what prompted each one. Some hold up. For the rest, the only honest note is his mood. The chapter does not condemn trading. It separates activity that follows from a process from activity that stands in for one, and it adds that doing nothing is not automatically wise either.',
    ],
    also: {
      title: 'The evidence, and its limits',
      pages: [50, 50],
      text: 'Mary sends a 1990s study of 66,465 households with discount-brokerage accounts, in which the heaviest traders earned well below the market. She agrees with John that one old sample predicts nothing today. Its question still stands: does the extra activity pay for itself? {note:7}',
    },
    scene: {
      title: 'Four weeks without reacting',
      pages: [51, 52],
      text: 'For a month John may not trade on daily commentary unless he can write down a new fact and what it does to value or risk. In week two an upgrade tells him nothing new and he leaves the position alone. In week three a company he owns takes on heavy new borrowing, and he reads the filing and acts.',
    },
    changes: [
      { text: 'Records deliberate decisions to hold next to his trades.', pages: [52, 52] },
      { text: 'Tapes a pre-trade checklist to his desk. It ends with the option of doing nothing.', pages: [53, 53] },
      { text: 'Stops judging the change by a few weeks of returns.', pages: [53, 53] },
    ],
    principle: 7,
    connections: [
      { to: 'chapter-03', text: 'The habit of writing down what would change his mind, begun there, becomes a daily test.' },
      { to: 'chapter-06', text: 'The cost side of the same habit: spreads, taxes and a tangle for his accountant.' },
      { to: 'chapter-09', text: 'The "what new fact?" test becomes the test for information itself.' },
      { to: 'chapter-10', text: 'Holding and selling are shown as one discipline, and the checklist gains a cousin, the sell memo.' },
    ],
    lab: null,
    worksheets: ['E', 'G'],
    notes: [7],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-08',
    kind: 'chapter',
    number: 8,
    title: 'Value, Growth, or a Personality Crisis?',
    part: 'two',
    mistake: { ordinal: 'Five', name: 'Envy and Borrowed Strategies' },
    pages: [55, 61],
    gist: 'What worked for someone else was built for their life, not yours. That goes for Mary too.',
    idea: [
      "At Ray's fiftieth birthday party everything John has done looks like a mistake. Veltrix has recovered since he sold half, Northpoint is up sixty percent, and Ray's year looks about three times as good as his.",
      'On Monday he proposes a philosophy that takes a little of everything. Mary points out that it depends on knowing which approach will work next, and that Ray is running the same plan with better recent luck. Value and growth are not rival camps: growth is one input to what a business is worth. Copying Buffett or Ray will not work either, because their strategies were built for their circumstances.',
      'So he offers to copy her, and the chapter turns. The point, she says, was never to own less. It is to own what fits his life.',
    ],
    also: null,
    scene: {
      title: "Mary's two mistakes",
      pages: [58, 59],
      text: "In 2008 Mary borrowed to buy bank shares on a colleague's advice, and a margin call took her apartment deposit. That is the part she usually tells. Afterward she moved everything into cash and stayed there until 2013, waiting for a second crash. Those four quiet years, she now thinks, were the costlier mistake.",
    },
    changes: [
      { text: 'Writes down what he is actually competent to do, and admits some stocks were bought because they were fun to think about.', pages: [59, 60] },
      { text: 'Sets a small, labeled sum aside for research positions.', pages: [60, 60] },
      { text: 'Reduces his strategy to one paragraph. Its last sentence, taken from Mary, keeps enough invested to grow.', pages: [60, 60] },
      { text: "Notes under the fifth mistake that the borrowed strategies include Mary's.", pages: [61, 61] },
    ],
    principle: 8,
    connections: [
      { to: 'chapter-01', text: "Mary's deferred explanation of how she learned about markets is finally given." },
      { to: 'chapter-03', text: 'Passing on Northpoint, the right call by his own test, now looks like a sixty percent mistake.' },
      { to: 'chapter-04', text: 'The November 2008 margin call she mentioned on the phone, told in full.' },
      { to: 'chapter-05', text: 'Halving Veltrix, done for a sound reason, now looks like selling at the low.' },
      { to: 'chapter-09', text: "John repeats Mary's second mistake in miniature, and she recognizes it." },
      { to: 'chapter-10', text: 'The single-company limit in his new approach is what River Cloud gets trimmed back to.' },
      { to: 'chapter-12', text: 'Mary is fully invested again, and checks twice a year.' },
    ],
    lab: null,
    worksheets: [],
    notes: [],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-09',
    kind: 'chapter',
    number: 9,
    title: 'Signal, Noise, and One More Newsletter',
    part: 'three',
    mistake: null,
    pages: [65, 70],
    gist: 'Cut the noise, but not the filings.',
    idea: [
      "John once judged how serious an investor he was by the size of his unread count. Mary gives him a better test for any piece of information: could it change a decision? A war or an election may leave a holding untouched, and a loan covenant that never makes the news can decide a weak company's fate.",
      'He sorts what he reads into three bins: what a decision depends on, background he wants to understand, and stimulation. The last is by far the fullest. Then the book makes its sharpest point about subtraction by letting him overdo it.',
    ],
    also: null,
    scene: {
      title: 'Eighteen days',
      pages: [67, 68],
      text: 'In one evening John cancels eleven of his thirteen subscriptions and turns off every alert. Three weeks later a chance remark from Ray sends him to check Harbor Tools. It announced a large debt-financed acquisition eighteen days ago, and the filing alert was one he had switched off. Mary does not gloat. He cut the wrong thing, she says, as she once did.',
    },
    changes: [
      { text: 'Restores alerts for filings and press releases from every company he owns directly.', pages: [69, 69] },
      { text: 'Puts reviews on the calendar: the whole portfolio monthly, each company every quarter.', pages: [69, 69] },
      { text: 'Keeps two regular sources, and reads commentary for questions to test, not for conclusions.', pages: [69, 70] },
    ],
    principle: 9,
    connections: [
      { to: 'chapter-01', text: 'Fifteen newsletters, three before breakfast, and a phone he could barely leave face down.' },
      { to: 'chapter-06', text: 'The first two cancellations, and the test that separates a service worth paying for from one that only feels like work.' },
      { to: 'chapter-07', text: 'The two-question test for trades, widened to everything he reads.' },
      { to: 'chapter-08', text: "Mary's four years in cash, repeated in three weeks: subtraction for its own sake." },
      { to: 'chapter-10', text: 'With the right alerts restored, Harbor Tools gets a proper decision.' },
      { to: 'chapter-11', text: 'In his worst week Ray does the reverse and pays for one more newsletter.' },
    ],
    lab: 'signal',
    worksheets: ['B', 'G'],
    notes: [8],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-10',
    kind: 'chapter',
    number: 10,
    title: 'When Do I Sell?',
    part: 'three',
    mistake: null,
    pages: [71, 76],
    gist: "A sale should answer to facts, value, size or need. Never to yesterday's price alone.",
    idea: [
      'By November two holdings raise the selling question at once. River Cloud has nearly doubled and become his largest position. Harbor Tools is digesting its acquisition.',
      'John wants a rule of thumb. Mary gives him reasons instead: the thesis has broken, the price has run far ahead of value, the position has grown too large, or he needs the money. A falling price is not on the list. It may mean several things, and his job is to find out which.',
      'They design a sell memo of eight prompts. The last asks for the evidence that would make him keep the stock, so that the memo does not become publicity for a decision already made.',
    ],
    also: null,
    scene: {
      title: '6:05 in the evening',
      pages: [74, 75],
      text: 'John gives Harbor Tools one more quarter and writes down what he will look for. In February it arrives: the company cuts three years of cash-flow forecasts. The shares fall after hours and he feels the pull to buy more. A lower price, he tells Mary, does not repair the thesis. He finishes the memo and sells most of the position the following week.',
    },
    changes: [
      { text: 'Trims River Cloud to the limit he has set for any one company.', pages: [73, 74] },
      { text: 'A month later another holding has a poor quarter. Checked against its memo, the long-term picture is intact, and he holds. Same procedure, opposite result.', pages: [75, 75] },
    ],
    principle: 10,
    connections: [
      { to: 'introduction', text: 'The basic question he could not answer: what would it take for him to sell?' },
      { to: 'chapter-02', text: '"When would you sell it?" was asked about Veltrix and went unanswered.' },
      { to: 'chapter-03', text: 'Harbor Tools was the one idea he had time for, and the sentence about what would change his mind was the seed of the memo.' },
      { to: 'chapter-05', text: 'Size as a reason to sell: Veltrix was halved for it, and River Cloud is trimmed for it.' },
      { to: 'chapter-08', text: 'The single-company limit comes from the approach he wrote after the party.' },
      { to: 'chapter-09', text: 'The acquisition he found out about eighteen days late.' },
    ],
    lab: null,
    worksheets: ['F'],
    notes: [],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-11',
    kind: 'chapter',
    number: 11,
    title: 'Two Futures, One Market',
    part: 'three',
    mistake: null,
    pages: [77, 83],
    gist: 'The same fall hits both men. Only one of them is forced to sell.',
    idea: [
      'Eighteen months after the first coffee the market turns, with no single cause. Prices move first and the confident explanations follow.',
      'On Monday Ray gets a margin call. Northpoint and his leveraged fund have both fallen hard, he has borrowed against both, and his spare cash went into more Northpoint in August. The broker sells part of his position that morning.',
      'John loses money too, and a process does not spare him the fear. What he is spared is a deadline. The tuition is in savings, the emergency fund is whole and nothing is borrowed, so nobody can sell on his behalf.',
    ],
    also: {
      title: 'What the book does not claim',
      pages: [103, 103],
      text: 'The Notes say plainly that nobody has tested the two futures against market data. They are an illustration, not evidence about returns.',
    },
    scene: {
      title: 'The better year and the better week',
      pages: [80, 82],
      text: "Ray visits and invites John to gloat. John declines. Ray's way earned far more last year, and his own has ways of failing that he lists. The one advantage he claims is that nobody can force his hand. Which of them decided better, he says, will take much longer to know.",
    },
    changes: [
      { text: "Tells Lena the losses change none of their plans, and that Emma's fees were never in the market.", pages: [79, 80] },
      { text: "Calls Ray, at Mary's prompting.", pages: [80, 80] },
      { text: 'Writes a letter for his future self: what he means to protect, and what he is willing to risk.', pages: [82, 82] },
    ],
    principle: 11,
    connections: [
      { to: 'chapter-03', text: 'Northpoint, the tip John passed on, is where Ray is hit hardest.' },
      { to: 'chapter-04', text: 'The kitchen money moved, the loan paid down, and the leveraged fund Mary warned about. All three matter this week.' },
      { to: 'chapter-05', text: "Mary's caution that separate-looking holdings may drop as one comes true for John as well." },
      { to: 'chapter-08', text: 'John says he knows someone who sat in cash for years, and does not name her.' },
      { to: 'chapter-09', text: 'Ray reaches for one more newsletter. It gives him confident explanations and no sleep.' },
      { to: 'chapter-12', text: 'Ray asks whether Mary would have coffee with him.' },
    ],
    lab: null,
    worksheets: ['A'],
    notes: [],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'chapter-12',
    kind: 'chapter',
    number: 12,
    title: 'The Price of Peace',
    part: 'three',
    mistake: null,
    pages: [85, 89],
    gist: "Three years on, and the only secret is that there isn't one.",
    idea: [
      'Three years after the first conversation John still cannot predict the market, and no longer thinks he has to. What he knows instead is about his own arrangements: what each exposure is for, what he pays, and when a company is due for review.',
      'He makes no claim that simple beats everything. He is as ambitious as before and choosier about where the ambition goes. The lesson he credits Mary with above all is that removal has a limit.',
    ],
    also: null,
    scene: {
      title: 'The first question, again',
      pages: [88, 89],
      text: 'Ray arrives with some thirty ideas for things to buy. John reaches for a napkin and a pen and asks him the question Mary asked three years before: what could he remove?',
    },
    changesTitle: 'What each removal did',
    changes: [
      { text: 'No loan: the decisions that mattered stayed his.', pages: [86, 87] },
      { text: 'No hidden duplicates: he could see his real risks.', pages: [87, 87] },
      { text: 'No pointless costs: he kept more of the return.', pages: [87, 87] },
      { text: 'No reasonless trades: activity stopped passing for progress.', pages: [87, 87] },
      { text: "No envy: his plans stopped following Ray's parties.", pages: [87, 87] },
    ],
    principle: 12,
    connections: [
      { to: 'chapter-01', text: 'The same café in the same month. Back then, being asked what he could remove sounded to him like giving up.' },
      { to: 'chapter-03', text: 'Three lists, promised to Emma for Thanksgiving.' },
      { to: 'chapter-04', text: 'The first of five removals he looks back on. He gives one sentence each to chapters 4 through 8.' },
      { to: 'chapter-08', text: "Mary's warning that subtraction can go too far is the part he says he needed most." },
      { to: 'chapter-09', text: 'Still two newsletters.' },
      { to: 'chapter-11', text: 'Ray takes up the coffee he asked about.' },
      { to: 'epilogue', text: 'One more page, the next morning.' },
    ],
    lab: null,
    worksheets: ['G'],
    notes: [],
  },

  // -----------------------------------------------------------------------------
  {
    id: 'epilogue',
    kind: 'back',
    number: null,
    title: 'An Empty Space on the Screen',
    label: 'Epilogue',
    part: null,
    mistake: null,
    pages: [91, 91],
    gist: 'A watchlist with a gap left empty on purpose.',
    idea: [
      'One page. The spreadsheet is plainer than the first one and more useful.',
      'The next morning John has breakfast in the finished kitchen while a stock he does not own goes up.',
    ],
    also: null,
    scene: {
      title: 'The gap',
      pages: [91, 91],
      text: 'The watchlist ends in a row John has left empty on purpose. It is the title of the book made visible: something not added.',
    },
    changesTitle: 'What has changed since the first morning',
    changes: [],
    principle: null,
    connections: [
      { to: 'chapter-01', text: 'The gutted kitchen and the 5:42 notification, answered by an ordinary breakfast.' },
      { to: 'chapter-02', text: 'Forty-seven rows and a Conviction column, now a plainer and more useful sheet.' },
      { to: 'chapter-03', text: 'Missing winners was the fear that filled the watchlist. On the last page one rises without him and nothing happens.' },
    ],
    lab: null,
    worksheets: [],
    notes: [],
  },
];
