import '@fontsource/archivo/latin-600.css';
import '@fontsource/archivo/latin-800.css';
import '@fontsource/lato/latin-400.css';
import '@fontsource/lato/latin-700.css';
import './style.css';
import Lenis from 'lenis';
import { CONTACT, STAGES, STOPS, TIERS, LEGS, BUDGET, GIFTS } from './data.js';
import { DONATE, FORMS } from './config.js';
import { t, getLang, applyLang, pickInitialLang, loadHindi } from './i18n.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = new Intl.NumberFormat('en-IN');

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch { return false; }
}
const has3D = webglOK();
document.documentElement.classList.toggle('no-webgl', !has3D);
document.documentElement.classList.toggle('reduced', reduced);

// ---------------- content from data.js ----------------
$('#stops-grid').innerHTML = STOPS.map((s, i) => `
  <article class="stop reveal">
    <span class="stop-n">${String(i + 1).padStart(2, '0')}</span>
    <p class="kicker">${s.day}</p>
    <h3>${s.name}</h3>
    <p>${s.text}</p>
  </article>`).join('');

$('#tiers').innerHTML = TIERS.map((t, i) => `
  <article class="tier reveal${i === 0 ? ' tier-lead' : ''}">
    <div class="tier-top"><h4>${t.name}</h4><span class="slots">${t.slots}</span></div>
    <p>${t.text}</p>
  </article>`).join('');

$('#legs').innerHTML = LEGS.map((l) => `
  <div class="leg reveal ${l.available ? '' : 'is-taken'}">
    <div><b>${l.name}</b><span>${l.dates} · ${inr.format(l.km)} km</span></div>
    <p>${l.moment}</p>
    <em>${l.available ? 'Available' : 'Taken'}</em>
  </div>`).join('');

const total = BUDGET.reduce((a, b) => a + b.lean, 0);
$('#budget').innerHTML = `
  <div class="budget-head"><span>Lean budget</span><b>₹${inr.format(total)}</b></div>
  ${BUDGET.map((b) => `
    <div class="brow">
      <div class="brow-top"><span>${b.item}</span><b>₹${inr.format(b.lean)}</b></div>
      <div class="bbar"><i style="--w:${((b.lean / total) * 100).toFixed(1)}%"></i></div>
    </div>`).join('')}
  <p class="budget-note">Working estimates for 2026–27, re-quoted before any commitment. The full campaign budget is about ₹9 lakh.</p>`;

$('#contact-list').innerHTML = CONTACT.people.map((p) => `
  <li><b>${p.name}</b><span>${p.role}</span><a href="tel:${p.phone.replace(/\s/g, '')}">${p.phone}</a></li>`).join('')
  + `<li><b>Email</b><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>`;

$('#join-mail').href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Dhara in our town')}`;

// stage cards inside the journey
const steps = $('.journey-steps');
STAGES.forEach((s, i) => {
  const d = document.createElement('div');
  d.className = 'jstep';
  d.innerHTML = `
    <div class="jcard" style="--c:${s.color}">
      <p class="kicker"><span class="dot"></span>Stage ${s.id} · ${s.days} · ${s.dates}</p>
      <h3>${s.name}</h3>
      <p class="jroute">${s.from} → ${s.to} · <b>${inr.format(s.km)} km</b></p>
      <p class="jmood">${s.mood}</p>
      <p>${s.text}</p>
    </div>`;
  steps.appendChild(d);
});
const fin = document.createElement('div');
fin.className = 'jstep jstep-end';
fin.innerHTML = `<div class="jcard"><p class="kicker">Day 31 · 22 June 2027</p><h3>The sea at Gangasagar</h3><p>2,538 km ridden, 26 riding days, 4 rest days and a glacier trek. The river stays inside India the whole way: at Farakka the dashed line is the Padma, which we do not ride.</p><a class="btn btn-gold" href="#partner">Be part of the ride</a></div>`;
steps.appendChild(fin);

const labelsLayer = document.createElement('div');
labelsLayer.className = 'map-labels';
labelsLayer.setAttribute('aria-hidden', 'true');
$('.journey-sticky').appendChild(labelsLayer);

// ---------------- language ----------------
function splitHeads() {
  if (reduced) return;
  $$('h2.split').forEach((h) => {
    if (h.dataset.plain === undefined) h.dataset.plain = h.textContent.trim();
    const words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map((w, i) => `<span class="w"><span style="--d:${i * 50}ms">${w}</span></span>`).join(' ');
  });
}
const unsplitHeads = () => $$('h2.split').forEach((h) => { if (h.querySelector('.w')) h.textContent = h.textContent.replace(/\s+/g, ' ').trim(); });
const langBtn = $('#lang-toggle');
const syncLangBtn = () => {
  const hi = getLang() === 'hi';
  langBtn.textContent = hi ? 'English' : 'हिंदी';
  langBtn.lang = hi ? 'en' : 'hi';
  langBtn.setAttribute('aria-label', hi ? 'Switch to English' : 'हिंदी में पढ़ें');
};
const onLang = [];
async function switchLang(next) {
  if (next === 'hi') await loadHindi();
  unsplitHeads();
  applyLang(next);
  splitHeads();
  syncLangBtn();
  onLang.forEach((f) => f());
  document.documentElement.classList.remove('lang-wait');
}
const lang0 = pickInitialLang();
if (lang0 === 'hi') {
  document.documentElement.classList.add('lang-wait'); // avoid a flash of English
  setTimeout(() => document.documentElement.classList.remove('lang-wait'), 1500);
  switchLang('hi');
} else {
  applyLang('en');
}
syncLangBtn();
langBtn.addEventListener('click', () => switchLang(getLang() === 'hi' ? 'en' : 'hi'));
// Warm the Hindi files when the visitor shows interest in the button.
['pointerenter', 'focus'].forEach((ev) => langBtn.addEventListener(ev, () => { if (getLang() === 'en') loadHindi(); }, { once: true }));

// ---------------- smooth scroll ----------------
let lenis = null;
// Smooth wheel scrolling on desktop only; phones keep native touch scrolling.
if (!reduced && window.matchMedia('(pointer: fine)').matches) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: true });
}
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const el = $(id);
  if (!el) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(el, { offset: -70, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  history.replaceState(null, '', id);
}));

// ---------------- nav ----------------
const nav = $('#nav');
const navState = () => nav.classList.toggle('is-solid', window.scrollY > 80);
window.addEventListener('scroll', navState, { passive: true });
navState();

// ---------------- scroll helpers (one rect read per frame) ----------------
const progressOf = (el, pinned = true) => {
  const r = el.getBoundingClientRect();
  const span = pinned ? r.height - window.innerHeight : r.height;
  return Math.max(0, Math.min(1, -r.top / Math.max(1, span)));
};
const onScroll = [];
let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; onScroll.forEach((f) => f()); });
}, { passive: true });

// ---------------- hero ----------------
const heroEl = $('.hero'), heroInner = $('.hero-inner');
let heroState = { reveal: 1, scroll: 0 };
const idle = (fn, timeout = 1200) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, 300));
if (has3D) {
  const start = () => idle(() => import('./hero.js').then(({ initHero }) => {
    heroState = initHero($('#hero-canvas'), { reducedMotion: reduced });
    if (!reduced) {
      // draw the wheel and river in over ~3 s (ease in-out)
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.max(0, Math.min(1, (now - t0) / 3200));
        heroState.reveal = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }));
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
}
onScroll.push(() => {
  const p = progressOf(heroEl, false);
  heroState.scroll = p;
  if (!reduced) heroInner.style.cssText = `transform: translate3d(0, ${(-p * 18).toFixed(2)}%, 0); opacity: ${(1 - p * 0.8).toFixed(3)}`;
});

// countdown to flag-off
const flag = new Date('2027-05-24T06:00:00+05:30');
const cd = () => {
  const d = Math.max(0, Math.ceil((flag - Date.now()) / 86400000));
  $('[data-cd="d"]').textContent = inr.format(d);
};
cd(); setInterval(cd, 60000);

// ---------------- reveals (IntersectionObserver + CSS transitions) ----------------
if (!reduced) {
  document.documentElement.classList.add('anim');
  splitHeads();
  const countUp = (el) => {
    const n = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1600;
    const step = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + inr.format(Math.round(n * e)) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.dataset.count) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('.section .reveal, .stats .stat, .split, .budget, [data-count], .jcard').forEach((el) => io.observe(el));
}

// ---------------- journey (loads when near) ----------------
const journeyEl = $('#journey');
if (has3D) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import('./journey.js').then(({ initJourney }) => {
      const st = initJourney($('#journey-canvas'), {
        day: $('#hud-day'), km: $('#hud-km'), el: $('#hud-el'), place: $('#hud-place'), bar: $('#journey-bar'), labels: labelsLayer,
      }, { reducedMotion: reduced });
      applyLang(getLang(), labelsLayer);
      onLang.push(() => applyLang(getLang(), labelsLayer));
      const upd = () => { st.progress = progressOf(journeyEl); };
      onScroll.push(upd); upd();
    });
  }, { rootMargin: '100% 0px' });
  io.observe(journeyEl);
}

// ---------------- giving ----------------
function renderGive() {
  const fmtR = (n) => '₹' + inr.format(n);
  $('#raised').textContent = fmtR(DONATE.raised);
  $('#target').textContent = fmtR(DONATE.target);
  const pct = Math.max(0, Math.min(100, (DONATE.raised / DONATE.target) * 100));
  $('#raise-bar').style.width = pct.toFixed(1) + '%';
  $('#raise-note').textContent = DONATE.raised > 0
    ? t('{p}% of the cash target').replace('{p}', Math.round(pct)) + (DONATE.updated ? ' · ' + t('updated') + ' ' + DONATE.updated : '')
    : t('The count starts when giving opens.');

  const amounts = $('#amounts');
  const cur = +(amounts.dataset.sel || GIFTS[2].amount);
  amounts.innerHTML = GIFTS.map((g) => `<button type="button" role="radio" aria-checked="${g.amount === cur}" data-amt="${g.amount}">${fmtR(g.amount)}</button>`).join('');
  const sel = GIFTS.find((g) => g.amount === cur) || GIFTS[2];
  $('#give-what').textContent = t(sel.what);

  const intl = $('#tab-intl').getAttribute('aria-selected') === 'true';
  const url = intl ? DONATE.internationalUrl : DONATE.indiaUrl;
  const live = DONATE.open && /^https:\/\//.test(url || '');
  const cta = $('#give-cta');
  if (live) {
    cta.innerHTML = `<a class="btn btn-gold" href="${url}" target="_blank" rel="noopener">${intl ? t('Give through our partner') : t('Give on the secure page')} <span aria-hidden="true">↗</span></a>
      <p class="give-fine">${intl ? t('You will finish on the partner’s page, in your currency.') : t('You pay on a secure payment page and get a receipt by email.')}</p>`;
    $('#notify-form').hidden = true;
  } else {
    cta.innerHTML = `<p class="give-soon"><b>${t('Giving opens soon.')}</b> ${t('Leave your email and we will write once it is open.')}</p>`;
    $('#notify-form').hidden = false;
  }
}
$('#amounts').addEventListener('click', (e) => {
  const b = e.target.closest('[data-amt]');
  if (!b) return;
  $('#amounts').dataset.sel = b.dataset.amt;
  renderGive();
  $(`[data-amt="${b.dataset.amt}"]`).focus();
});
$('#amounts').addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  const i = GIFTS.findIndex((g) => g.amount === +($('#amounts').dataset.sel || GIFTS[2].amount));
  const n = GIFTS[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + GIFTS.length) % GIFTS.length];
  $('#amounts').dataset.sel = n.amount;
  renderGive();
  $(`[data-amt="${n.amount}"]`).focus();
});
const tabs = [$('#tab-in'), $('#tab-intl')];
const selectTab = (tab) => {
  tabs.forEach((x) => {
    const on = x === tab;
    x.setAttribute('aria-selected', on);
    x.tabIndex = on ? 0 : -1;
    $('#' + x.getAttribute('aria-controls')).hidden = !on;
  });
  renderGive();
};
tabs.forEach((x, i) => {
  x.addEventListener('click', () => selectTab(x));
  x.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const n = tabs[(i + 1) % 2];
    selectTab(n); n.focus();
  });
});
renderGive();
onLang.push(renderGive);

// ---------------- forms ----------------
// With FORMS.endpoint set, entries are posted there; otherwise the visitor's email app opens, pre-filled.
const mail = (subject, body) => { window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; };
async function send(kind, fields, subject, body) {
  if (!FORMS.endpoint) { mail(subject, body); return 'mail'; }
  const res = await fetch(FORMS.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...FORMS.extra, form: kind, subject, ...fields, page_language: getLang() }),
  });
  if (!res.ok) throw new Error('send failed ' + res.status);
  return 'sent';
}
const say = (el, text, ok) => { el.textContent = text; el.className = 'form-msg ' + (ok ? 'is-ok' : 'is-error'); };

$('#partner-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget, msg = $('#partner-msg'), btn = $('button[type="submit"]', f);
  const bad = $$('input[required]', f).filter((i) => !i.value.trim() || (i.type === 'email' && !i.checkValidity()));
  $$('input', f).forEach((i) => i.removeAttribute('aria-invalid'));
  if (bad.length) {
    bad.forEach((i) => i.setAttribute('aria-invalid', 'true'));
    bad[0].focus();
    say(msg, t('Please fill in your name, organisation and a valid email.'), false);
    return;
  }
  const d = new FormData(f);
  const fields = { name: d.get('name'), organisation: d.get('org'), email: d.get('email'), phone: d.get('phone') || '', interests: d.getAll('interest').join(', ') || 'Not sure yet', message: d.get('message') || '' };
  btn.disabled = true;
  try {
    const how = await send('partner', fields, `Partnership proposal request: ${fields.organisation}`,
      `Name: ${fields.name}\nOrganisation: ${fields.organisation}\nEmail: ${fields.email}\nPhone: ${fields.phone || '-'}\nInterested in: ${fields.interests}\n\n${fields.message}`);
    if (how === 'sent') { f.reset(); say(msg, t('Thank you. Your request is in, and we will reply within two working days.'), true); }
    else say(msg, t('Your email app should open with the request filled in. Just press send.'), true);
  } catch {
    say(msg, t('That did not go through. Please try again, or write to us at') + ' ' + CONTACT.email, false);
  } finally { btn.disabled = false; }
});

$('#notify-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = $('#notify-email').value.trim(), msg = $('#notify-msg');
  if (!$('#notify-email').checkValidity()) { say(msg, t('Please enter a valid email.'), false); return; }
  try {
    const how = await send('notify', { email: v }, 'Notify me when Dhara support opens', `Please let me know when individual support opens.\n\nMy email: ${v}`);
    if (how === 'sent') { e.currentTarget?.reset?.(); $('#notify-email').value = ''; say(msg, t('Thank you. We will write when giving opens.'), true); }
    else say(msg, t('Your email app should open. Press send and we will write when giving opens.'), true);
  } catch {
    say(msg, t('That did not go through. Please try again, or write to us at') + ' ' + CONTACT.email, false);
  }
});
