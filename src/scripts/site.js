const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* "Where are you right now?" selector */
(() => {
  const pill = $('.pill');
  const tabs = $$('[data-seg]');
  const panels = $$('[data-seg-panel]');
  if (!tabs.length) return;
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    const i = Number(tab.dataset.seg);
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
    if (pill) pill.style.transform = `translateX(${i * 100}%)`;
    panels.forEach((p) => { p.hidden = Number(p.dataset.segPanel) !== i; });
  }));
})();

/* FAQ: one open at a time, one always open */
(() => {
  const items = $$('[data-faq]');
  if (!items.length) return;
  items.forEach((btn) => btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-expanded') === 'true') return;
    items.forEach((b) => b.setAttribute('aria-expanded', String(b === btn)));
  }));
})();

/* Risk calculator */
(() => {
  const acc = $('[data-in="acc"]');
  const risk = $('[data-in="risk"]');
  if (!acc || !risk) return;
  const out = (name) => $(`[data-out="${name}"]`);
  const fmt = (n) => Math.round(n).toLocaleString('en-GB');
  const update = () => {
    const a = Number(acc.value);
    const r = Number(risk.value);
    const set = (name, text) => { const el = out(name); if (el) el.textContent = text; };
    set('acc', fmt(a));
    set('risk', String(r));
    set('loss', fmt(a * r / 100));
    set('left', fmt(a * Math.pow(1 - r / 100, 5)));
  };
  acc.addEventListener('input', update);
  risk.addEventListener('input', update);
  update();
})();

/* Book: each time it scrolls into view it tilts, the cover opens and the pages
   start turning. It closes again once it is off screen, so the opening replays.
   Tap pauses or resumes. Stays a closed book under Reduce Motion. */
(() => {
  const book = $('[data-book]');
  if (!book) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting && e.intersectionRatio >= 0.5) book.classList.add('is-open');
      if (!e.isIntersecting) book.classList.remove('is-open');
      book.classList.toggle('is-live', e.isIntersecting);
    });
  }, { threshold: [0, 0.5] });
  io.observe(book);
  book.addEventListener('click', () => {
    const paused = book.classList.toggle('is-paused');
    book.setAttribute('aria-pressed', String(paused));
  });
})();

/* Scroll reveal: blocks rise in, staggered within each section, every time they
   come back into view (not only on the first load). */
(() => {
  const sections = $$('main > section:not(#top)');
  if (!sections.length || !('IntersectionObserver' in window)) return;
  const timers = new WeakMap();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const el = e.target;
      clearTimeout(timers.get(el));
      if (e.isIntersecting && e.intersectionRatio >= 0.12) {
        if (!el.classList.contains('reveal')) return; // already landed
        el.classList.add('in');
        // Hand the element back to its own styles (hover lift, etc.) once it has landed.
        const wait = 900 + (parseFloat(el.style.getPropertyValue('--d')) || 0);
        timers.set(el, setTimeout(() => el.classList.remove('reveal', 'in'), wait));
      } else if (!e.isIntersecting) {
        // Fully off screen: reset so it animates in again next time.
        el.classList.remove('in');
        el.classList.add('reveal');
      }
    });
  }, { threshold: [0, 0.12] });

  sections.forEach((sec) => {
    let blocks = [...sec.children];
    // A lone wrapper with no card styling: reveal what is inside it instead.
    if (blocks.length === 1 && !blocks[0].style.borderRadius) blocks = [...blocks[0].children];
    const items = [];
    blocks.forEach((block) => {
      const cards = $$(':scope > .lift', block);
      if (cards.length > 1) items.push(...cards);
      else items.push(block);
    });
    items.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
      io.observe(el);
    });
  });
})();

/* Hero: replay its entrance whenever it scrolls back into view */
(() => {
  const hero = $('#top');
  if (!hero || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const parts = $$('.rise, .photo-in, .draw', hero.parentElement || hero);
  let away = false;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { away = true; return; }
    if (!away) return;
    away = false;
    parts.forEach((el) => {
      el.style.animation = 'none';
      void el.offsetWidth; // restart the CSS animation
      el.style.animation = '';
    });
  }, { threshold: 0 });
  io.observe(hero);
})();

/* TikTok player sheet */
(() => {
  const sheet = $('[data-sheet]');
  const cards = $$('[data-video]');
  if (!sheet || !cards.length) return;
  const player = $('[data-player]', sheet);
  const title = $('[data-sheet-title]', sheet);
  const views = $('[data-sheet-views]', sheet);
  const link = $('[data-sheet-link]', sheet);
  const closeBtn = $('[data-close-main]', sheet);
  let opener = null;
  let clearTimer = 0;

  const open = (card) => {
    const id = card.dataset.video;
    if (!id || !player) return;
    clearTimeout(clearTimer);
    opener = card;
    if (title) title.textContent = card.dataset.title || '';
    if (views) views.textContent = card.dataset.views || '';
    if (link) link.href = `https://www.tiktok.com/@richthetrader/video/${id}`;
    const frame = document.createElement('iframe');
    frame.src = `https://www.tiktok.com/player/v1/${id}?autoplay=1&rel=0&description=0&music_info=0`;
    frame.title = card.dataset.title || 'TikTok video';
    frame.allow = 'autoplay; fullscreen; encrypted-media';
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
    player.replaceChildren(frame);
    sheet.classList.add('on');
    sheet.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  };

  const close = () => {
    if (!sheet.classList.contains('on')) return;
    sheet.classList.remove('on');
    sheet.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    clearTimer = setTimeout(() => { if (player) player.replaceChildren(); }, 240);
    if (opener) opener.focus();
  };

  cards.forEach((card) => card.addEventListener('click', () => open(card)));
  $$('[data-close]', sheet).forEach((btn) => btn.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();

/* Email form: posts to Netlify Forms without leaving the page */
(() => {
  const form = $('[data-form]');
  if (!form) return;
  const status = $('[data-form-status]', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const say = (text) => { if (status) status.textContent = text; };
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      say("Got it. You're on the list.");
    } catch {
      say("That didn't send. Please try again in a moment.");
    }
  });
})();
