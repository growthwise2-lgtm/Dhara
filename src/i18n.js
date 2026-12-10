// English is written in the page itself. Hindi lives in hi.js, keyed by the
// exact English text (or HTML) of each element, so the page needs no markup changes.
// A string with no Hindi entry simply stays in English.
// hi.js and the Devanagari font load only when Hindi is actually used.

const SEL = 'h1 .line > span, h2, h3, h4, p, li, summary, a, button, label, span, b, em, i, time, blockquote, option';
const ATTRS = ['aria-label', 'placeholder', 'content'];
const norm = (s) => s.replace(/\s+/g, ' ').trim();

let HI = {};
let lang = 'en';
let touched = false; // has the page ever been translated?
export const getLang = () => lang;
export const t = (s) => (lang === 'hi' && HI[s]) || s;

let hiLoad = null;
export const loadHindi = () => hiLoad || (hiLoad = Promise.all([
  import('./hi.js').then((m) => { HI = m.HI; }),
  import('@fontsource/noto-sans-devanagari/devanagari-400.css'),
  import('@fontsource/noto-sans-devanagari/devanagari-700.css'),
  import('@fontsource/noto-sans-devanagari/devanagari-800.css'),
]));

export function pickInitialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'hi' || q === 'en') return q;
  try { const saved = localStorage.getItem('dhara-lang'); if (saved === 'hi' || saved === 'en') return saved; } catch { /* private mode */ }
  return (navigator.language || '').toLowerCase().startsWith('hi') ? 'hi' : 'en';
}

// Call loadHindi() first when switching to Hindi.
export function applyLang(next, root = document.body) {
  lang = next;
  document.documentElement.lang = next;
  document.documentElement.classList.toggle('is-hi', next === 'hi');
  try { localStorage.setItem('dhara-lang', next); } catch { /* ignore */ }
  if (next === 'en' && !touched) return; // the page is already English
  touched = true;
  for (const el of root.querySelectorAll(SEL)) {
    if (!el.isConnected) continue; // replaced along with a translated parent
    if (el.dataset.en === undefined) {
      if (!/[A-Za-z]/.test(el.textContent)) continue;
      const k = norm(el.innerHTML);
      if (!(k in HI)) continue;
      el.dataset.en = k;
    }
    el.innerHTML = next === 'hi' ? HI[el.dataset.en] : el.dataset.en;
  }
  for (const a of ATTRS) {
    const key = 'en' + a.replace(/-./g, (m) => m[1].toUpperCase()).replace(/^./, (c) => c.toUpperCase());
    for (const el of document.querySelectorAll(`[${a}]`)) {
      if (el.dataset[key] === undefined) {
        const v = norm(el.getAttribute(a));
        if (!(v in HI)) continue;
        el.dataset[key] = v;
      }
      el.setAttribute(a, next === 'hi' ? HI[el.dataset[key]] : el.dataset[key]);
    }
  }
  const html = document.documentElement;
  if (html.dataset.enTitle === undefined) html.dataset.enTitle = document.title;
  document.title = next === 'hi' && HI[html.dataset.enTitle] ? HI[html.dataset.enTitle] : html.dataset.enTitle;
}
