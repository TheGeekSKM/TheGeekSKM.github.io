/**
 * Site interactions. Runs on every `astro:page-load` (first load + each view-transition swap).
 * Everything registered here is torn down via one AbortController before the next page initialises.
 */
let controller: AbortController | null = null;
const observers: IntersectionObserver[] = [];

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export function initSite() {
  controller?.abort();
  observers.splice(0).forEach((o) => o.disconnect());
  controller = new AbortController();
  const { signal } = controller;

  initTheme(signal);
  initMobileNav(signal);
  initToTop(signal);
  initBlurIn();
  initReveal();
  initTilt(signal);
  initPreviews(signal);
  initFilters(signal);
}

/* ---------------------------------------------------------------- theme */
function initTheme(signal: AbortSignal) {
  const root = document.documentElement;
  const sync = () => {
    const light = root.getAttribute('data-theme') === 'light';
    document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) => {
      b.setAttribute('aria-pressed', String(light));
    });
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f5f5f4' : '#181818');
  };
  sync();
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) =>
    btn.addEventListener(
      'click',
      () => {
        const light = root.getAttribute('data-theme') !== 'light';
        if (light) root.setAttribute('data-theme', 'light');
        else root.removeAttribute('data-theme');
        try {
          if (light) localStorage.setItem('theme', 'light');
          else localStorage.removeItem('theme');
        } catch {}
        sync();
      },
      { signal },
    ),
  );
}

/* ----------------------------------------------------------- mobile nav */
function initMobileNav(signal: AbortSignal) {
  const nav = document.querySelector<HTMLElement>('[data-mobile-nav]');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  if (!nav || !openBtn) return;
  const setOpen = (open: boolean) => {
    nav.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) nav.querySelector<HTMLElement>('[data-menu-close]')?.focus();
    else openBtn.focus({ preventScroll: true });
  };
  openBtn.addEventListener('click', () => setOpen(true), { signal });
  nav.querySelector('[data-menu-close]')?.addEventListener('click', () => setOpen(false), { signal });
  nav.querySelectorAll('[data-menu-link]').forEach((a) =>
    a.addEventListener(
      'click',
      () => {
        nav.hidden = true;
        openBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      },
      { signal },
    ),
  );
  document.addEventListener('keydown', (e) => e.key === 'Escape' && !nav.hidden && setOpen(false), { signal });
  // Never leave the page scroll-locked across navigations
  document.body.style.overflow = '';
}

/* --------------------------------------------------------------- to top */
function initToTop(signal: AbortSignal) {
  const btn = document.querySelector<HTMLElement>('[data-to-top]');
  if (!btn) return;
  let ticking = false;
  const update = () => {
    btn.classList.toggle('is-visible', window.scrollY > 250);
    ticking = false;
  };
  update();
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true, signal },
  );
  btn.addEventListener(
    'click',
    (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    },
    { signal },
  );
}

/* ------------------------------------------------------ lazy blur-in */
function initBlurIn() {
  document.querySelectorAll<HTMLImageElement>('img.blur-in').forEach((img) => {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
}

/* ------------------------------------------------------- scroll reveal */
function initReveal() {
  const els = document.querySelectorAll<HTMLElement>('.reveal:not(.in-view)');
  if (!('IntersectionObserver' in window) || reducedMotion()) {
    els.forEach((el) => el.classList.add('in-view'));
    return;
  }
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
  );
  observers.push(io);
  els.forEach((el) => io.observe(el));
}

/* ---------------------------------------------------- tilt
   Replaces the 500-line vanilla-tilt.js with the same feel (max 5deg, perspective
   1000), and only runs for a fine pointer. */
function initTilt(signal: AbortSignal) {
  if (!finePointer() || reducedMotion()) return;
  const MAX = 5;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(1000px) rotateX(${(MAX - y * MAX * 2).toFixed(2)}deg) rotateY(${(x * MAX * 2 - MAX).toFixed(2)}deg)`;
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
    el.addEventListener('pointermove', onMove, { signal });
    el.addEventListener('pointerleave', onLeave, { signal });
  });
}

/* ---------------------------------------------- card video previews
   Desktop: hover (or keyboard focus) plays the loop. Touch: the card most in
   view plays automatically, one at a time. Reduced motion: never autoplay. */
function initPreviews(signal: AbortSignal) {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-preview-card]'));
  if (!cards.length || reducedMotion()) return;

  const load = (v: HTMLVideoElement) => {
    if (v.dataset.loaded) return;
    v.querySelectorAll<HTMLSourceElement>('source[data-src]').forEach((s) => (s.src = s.dataset.src!));
    v.load();
    v.dataset.loaded = '1';
  };
  const play = (card: HTMLElement) => {
    const v = card.querySelector<HTMLVideoElement>('video');
    if (!v) return;
    load(v);
    card.classList.add('is-playing');
    v.play().catch(() => card.classList.remove('is-playing'));
  };
  const stop = (card: HTMLElement) => {
    const v = card.querySelector<HTMLVideoElement>('video');
    card.classList.remove('is-playing');
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
  };

  if (finePointer()) {
    cards.forEach((card) => {
      card.addEventListener('pointerenter', () => play(card), { signal });
      card.addEventListener('pointerleave', () => stop(card), { signal });
      card.addEventListener('focusin', () => play(card), { signal });
      card.addEventListener('focusout', (e) => !card.contains(e.relatedTarget as Node) && stop(card), { signal });
    });
    return;
  }

  // Touch / iPad: autoplay the single most-visible card
  const ratios = new Map<HTMLElement, number>();
  let current: HTMLElement | null = null;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => ratios.set(e.target as HTMLElement, e.intersectionRatio));
      let best = null as HTMLElement | null;
      let bestRatio = 0.6;
      ratios.forEach((r, el) => {
        if (r >= bestRatio) {
          best = el;
          bestRatio = r;
        }
      });
      if (best !== current) {
        if (current) stop(current);
        current = best;
        if (current) play(current);
      }
    },
    { threshold: [0, 0.6, 0.8, 1] },
  );
  observers.push(io);
  cards.forEach((c) => io.observe(c));
  document.addEventListener('visibilitychange', () => document.hidden && current && stop(current), { signal });
}

/* ------------------------------------------------------- filter chips */
function initFilters(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-filter-group]').forEach((group) => {
    const target = document.getElementById(group.dataset.filterGroup!);
    if (!target) return;
    const chips = group.querySelectorAll<HTMLButtonElement>('[data-filter]');
    chips.forEach((chip) =>
      chip.addEventListener(
        'click',
        () => {
          const f = chip.dataset.filter!;
          chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
          const apply = () =>
            target.querySelectorAll<HTMLElement>('[data-category]').forEach((card) => {
              const cats = card.dataset.category!.split(' ');
              card.hidden = !(f === 'all' || cats.includes(f));
              if (!card.hidden) card.classList.add('in-view');
            });
          // Smooth re-flow where supported
          const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
          if (doc.startViewTransition && !reducedMotion()) doc.startViewTransition(apply);
          else apply();
        },
        { signal },
      ),
    );
  });
}
