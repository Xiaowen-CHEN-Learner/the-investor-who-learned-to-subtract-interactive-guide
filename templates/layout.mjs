// The frame every page shares: <head>, header with the chapters menu, footer.

import { book, parts } from '../content/book.mjs';
import { chapters } from '../content/chapters.mjs';
import { attr, text, smartenTextNodes, chapterHref, chapterName } from './helpers.mjs';

const NAV = [
  { href: 'threads.html', label: 'Threads', key: 'threads' },
  { href: 'timeline.html', label: 'Timeline', key: 'timeline' },
  { href: 'try.html', label: 'Try the numbers', key: 'try' },
  { href: 'workbook.html', label: 'Workbook', key: 'workbook' },
];

const FOOT = [
  { href: 'index.html', label: 'Home' },
  { href: 'whos-who.html', label: "Who's who" },
  { href: 'sources.html', label: 'Notes and sources' },
  { href: 'about.html', label: 'About this guide' },
];

/** The grouped list of chapters used in the header menu and at the foot of chapter pages. */
export function chapterList(ctx, currentId = null) {
  const item = (c) => {
    const current = c.id === currentId ? ' aria-current="page"' : '';
    const num = c.number ? `<span class="cl-num">${c.number}</span>` : `<span class="cl-num cl-num-word">${text(c.label)}</span>`;
    const minus = c.mistake ? '<span class="cl-minus" aria-hidden="true">−</span>' : '';
    const sr = c.mistake ? `<span class="vh">, mistake ${c.mistake.ordinal.toLowerCase()}</span>` : '';
    return `<li><a href="${attr(chapterHref(ctx, c))}"${current}>${num}<span class="cl-title">${text(c.title)}${sr}</span>${minus}</a></li>`;
  };
  const intro = chapters.find((c) => c.id === 'introduction');
  const epilogue = chapters.find((c) => c.id === 'epilogue');
  const groups = parts
    .map((p) => {
      const list = chapters.filter((c) => c.part === p.id);
      return `<div class="cl-group">
        <p class="cl-part">${text(p.label)}: ${text(p.title)}</p>
        <ol class="cl-list">${list.map(item).join('')}</ol>
      </div>`;
    })
    .join('\n');
  return `<div class="chapter-list">
    <ol class="cl-list cl-solo">${item(intro)}</ol>
    ${groups}
    <ol class="cl-list cl-solo">${item(epilogue)}</ol>
  </div>`;
}

function header(ctx) {
  const nav = NAV.map((n) => {
    const current = ctx.navKey === n.key ? ' aria-current="page"' : '';
    return `<li><a href="${ctx.root}${n.href}"${current}>${text(n.label)}</a></li>`;
  }).join('');
  const inChapters = ctx.navKey === 'chapters';
  return `<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="${ctx.root}index.html">
      <span class="brand-mark" aria-hidden="true"></span>
      <span class="brand-text"><span class="brand-title">${text(book.title)}</span> <span class="brand-sub">${text(book.guideName)}</span></span>
    </a>
    <nav class="site-nav" aria-label="Site">
      <ul>
        <li class="nav-chapters">
          <details class="menu" data-menu>
            <summary${inChapters ? ' class="is-current"' : ''}>Chapters</summary>
            <div class="menu-panel">
              ${chapterList(ctx, ctx.chapterId)}
              <p class="menu-foot"><a href="${ctx.root}index.html#contents">Full contents, with a line on each chapter</a></p>
            </div>
          </details>
        </li>
        ${nav}
      </ul>
    </nav>
  </div>
</header>`;
}

function footer(ctx) {
  const links = FOOT.map((f) => `<li><a href="${ctx.root}${f.href}">${text(f.label)}</a></li>`).join('');
  return `<footer class="site-footer">
  <div class="wrap">
    <ul class="foot-links">${links}</ul>
    <p class="foot-note">A study companion to <em>${text(book.title)}</em> by ${text(book.author)}. The summaries are paraphrases written for this guide. The book itself is ${text(book.copyright)} and is not reproduced here.</p>
    <p class="foot-note">For education only. Nothing here is investment, financial, tax or legal advice, and the people and companies in the book are fictional.</p>
  </div>
</footer>`;
}

/**
 * @param ctx   { root, navKey, chapterId, threadIds }
 * @param page  { title, description, main, scripts?: string[], bodyClass?: string }
 */
export function layout(ctx, page) {
  const title = page.title ? `${page.title} | ${book.title}: ${book.guideName}` : `${book.title}: ${book.guideName}`;
  const scripts = ['assets/js/site.js', ...(page.scripts ?? [])]
    .map((src) => `<script src="${ctx.root}${src}" defer></script>`)
    .join('\n');
  // The minus sign is the site's mark, so it is the favicon too.
  const favicon =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23fff'/%3E%3Crect x='6' y='13.5' width='20' height='5' rx='1' fill='%23c8372d'/%3E%3C/svg%3E";
  return smartenTextNodes(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${text(title)}</title>
<meta name="description" content="${attr(page.description)}">
<meta name="color-scheme" content="light">
<link rel="icon" href="${favicon}">
<link rel="preload" href="${ctx.root}assets/fonts/literata-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${ctx.root}assets/css/site.css">
<script>document.documentElement.classList.add('js');</script>
</head>
<body${page.bodyClass ? ` class="${attr(page.bodyClass)}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
${header(ctx)}
<main id="main" tabindex="-1">
${page.main}
</main>
${footer(ctx)}
${scripts}
</body>
</html>
`);
}
