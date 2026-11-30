// Small helpers shared by every page template: escaping, typography, links,
// page references and the tiny inline markup used in /content.

import { chapters } from '../content/chapters.mjs';

const byId = new Map(chapters.map((c) => [c.id, c]));

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const attr = (s) => esc(s).replace(/"/g, '&quot;');

/** Straight quotes to curly ones. Content files are written with plain quotes. */
export function smart(s) {
  return String(s)
    .replace(/(^|[\s(\[{>–—-])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s(\[{>–—-])'/g, '$1‘')
    .replace(/'/g, '’');
}

/**
 * Curly quotes for every piece of text in a finished page, leaving tags, attributes,
 * scripts and styles alone. Content strings are already converted one by one; this
 * catches sentences written directly in the templates.
 */
export function smartenTextNodes(html) {
  let skipping = null;
  let afterClosingTag = false;
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        const m = /^<\s*(\/?)\s*([a-zA-Z0-9]+)/.exec(part);
        if (m) {
          const closing = m[1] === '/';
          const tag = m[2].toLowerCase();
          if (!closing && (tag === 'script' || tag === 'style')) skipping = tag;
          else if (closing && tag === skipping) skipping = null;
          afterClosingTag = closing;
        }
        return part;
      }
      if (skipping || !part) return part;
      // Straight after a closing tag, a quote closes ("</em>'s"), it does not open.
      const text = afterClosingTag ? part.replace(/^'/, '\u2019').replace(/^"/, '\u201d') : part;
      afterClosingTag = false;
      return smart(text);
    })
    .join('');
}

/** Plain text for use inside HTML: escaped, with curly quotes. */
export const text = (s) => smart(esc(s));

// --- Chapters ---------------------------------------------------------------------

export function chapterById(id) {
  const c = byId.get(id);
  if (!c) throw new Error(`Unknown chapter id: ${id}`);
  return c;
}

/** Resolve the short forms used in content: 4, "4", "intro", "epilogue" or a full id. */
export function resolveChapter(ref) {
  const r = String(ref).trim();
  if (byId.has(r)) return byId.get(r);
  if (r === 'intro') return byId.get('introduction');
  if (/^\d+$/.test(r)) {
    const c = chapters.find((x) => x.number === Number(r));
    if (c) return c;
  }
  throw new Error(`Cannot resolve chapter reference: ${ref}`);
}

/** "Chapter 4", "Introduction", "Epilogue" */
export const chapterName = (c) => (c.number ? `Chapter ${c.number}` : c.label);
/** "chapter 4", "the introduction", "the epilogue": for the middle of a sentence */
export const chapterInSentence = (c) => (c.number ? `chapter ${c.number}` : `the ${c.label.toLowerCase()}`);
/** "Chapter 4: Borrowed Confidence" */
export const chapterFull = (c) => `${chapterName(c)}: ${c.title}`;

export const chapterHref = (ctx, c) => `${ctx.root}chapters/${c.id}.html`;

// --- Page references ----------------------------------------------------------------

export function pagesLong([a, b]) {
  return a === b ? `page ${a}` : `pages ${a}–${b}`;
}
/** "Pages 32–33": for a reference that stands on its own line */
export function pagesCap(pages) {
  const s = pagesLong(pages);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function pagesShort([a, b]) {
  return a === b ? `p. ${a}` : `pp. ${a}–${b}`;
}

// --- Inline markup -------------------------------------------------------------------
//   *emphasis*   {ch:4}   {ch:4|label}   {ws:C}   {note:3}   {thread:id|label}

export function inline(ctx, source) {
  let s = text(source);
  s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  s = s.replace(/\{(ch|ws|note|thread):([^}|]+)(?:\|([^}]+))?\}/g, (_, kind, ref, label) => {
    if (kind === 'ch') {
      const c = resolveChapter(ref);
      return `<a href="${attr(chapterHref(ctx, c))}">${label ?? chapterInSentence(c)}</a>`;
    }
    if (kind === 'ws') {
      return `<a href="${ctx.root}workbook.html#worksheet-${attr(ref.toLowerCase())}">${label ?? `Worksheet ${ref}`}</a>`;
    }
    if (kind === 'note') {
      return `<a class="note-ref" href="${ctx.root}sources.html#note-${attr(ref)}">${label ?? `Note ${ref}`}</a>`;
    }
    if (kind === 'thread') {
      if (!ctx.threadIds.has(ref)) throw new Error(`Unknown thread in content: ${ref}`);
      return `<a href="${ctx.root}threads.html#${attr(ref)}">${label ?? ref}</a>`;
    }
    return _;
  });
  if (/\{(ch|ws|note|thread):/.test(s)) throw new Error(`Unresolved inline token in: ${source}`);
  return s;
}

export const paras = (ctx, list, cls = '') =>
  list.map((p) => `<p${cls ? ` class="${cls}"` : ''}>${inline(ctx, p)}</p>`).join('\n');

/** Join a list as "a, b and c". */
export function sentenceList(items) {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** JSON safe to embed in a data-* attribute. */
export const dataJson = (obj) => attr(JSON.stringify(obj));

export const ORDINALS = ['One', 'Two', 'Three', 'Four', 'Five'];
