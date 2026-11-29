// Site-wide motion: smooth scrolling, reveals, count-ups, word reveal,
// magnetic buttons, card tilt, cursor, header behaviour. Everything is
// skipped when the visitor prefers reduced motion.
import Lenis from 'lenis';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const root = document.documentElement;

// Header: solid after scrolling, hides on scroll down, shows on scroll up.
const header = document.querySelector<HTMLElement>('.site-header');
let lastY = 0;
const onScroll = (y: number) => {
  if (!header) return;
  header.classList.toggle('scrolled', y > 40);
  header.classList.toggle('hide', y > 300 && y > lastY + 2);
  if (y < lastY - 2) header.classList.remove('hide');
  lastY = y;
  wordReveal();
};

// Smooth scrolling.
if (!reduce) {
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  const raf = (t: number) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  lenis.on('scroll', ({ scroll }: { scroll: number }) => onScroll(scroll));
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const el = document.querySelector(a.getAttribute('href')!);
      if (el) { e.preventDefault(); lenis.scrollTo(el as HTMLElement, { offset: -80 }); }
    })
  );
} else {
  addEventListener('scroll', () => onScroll(scrollY), { passive: true });
}

// Word-by-word statement reveal, linked to scroll position.
const statements = [...document.querySelectorAll<HTMLElement>('.statement')];
statements.forEach((s) => {
  const gold = new Set((s.dataset.gold ?? '').split(',').map((x) => x.trim().toLowerCase()));
  s.innerHTML = s.textContent!.trim().split(/\s+/).map((w) =>
    `<span class="w${gold.has(w.replace(/[^\w]/g, '').toLowerCase()) ? ' g' : ''}">${w}</span>`).join(' ');
});
function wordReveal() {
  statements.forEach((s) => {
    const words = s.querySelectorAll('.w');
    const r = s.getBoundingClientRect();
    const vh = innerHeight;
    const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  });
}
wordReveal();

// Count-up numbers.
const countUp = (el: HTMLElement) => {
  const raw = el.dataset.count!;
  const m = raw.match(/^([^\d]*)([\d.]+)(.*)$/);
  if (!m || reduce) { el.textContent = raw; return; }
  const [, pre, num, post] = m;
  const target = parseFloat(num);
  const dec = (num.split('.')[1] ?? '').length;
  const t0 = performance.now();
  const dur = 1600;
  const tick = (now: number) => {
    const t = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - t, 4);
    el.textContent = pre + (target * e).toFixed(dec) + post;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// Reveal on scroll (+ split lines, count-ups).
if (!reduce && 'IntersectionObserver' in window) {
  root.classList.add('js');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      el.classList.add('in');
      el.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
      if (el.dataset.count) countUp(el);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal, .split, [data-count]').forEach((el) => io.observe(el));
}

// Magnetic buttons.
if (fine && !reduce) {
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic || '0.3');
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .6s cubic-bezier(.22,.8,.2,1)';
      el.style.transform = '';
      setTimeout(() => (el.style.transition = ''), 600);
    });
  });

  // Tilt + spotlight cards.
  document.querySelectorAll<HTMLElement>('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', `${px * 100}%`);
      el.style.setProperty('--my', `${py * 100}%`);
      el.style.transform = `rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => (el.style.transform = ''));
  });

  // Cursor dot that grows over links.
  const dot = document.createElement('div');
  dot.className = 'cursor';
  document.body.appendChild(dot);
  let cx = 0, cy = 0, tx = 0, ty = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; dot.classList.add('on'); });
  document.addEventListener('pointerleave', () => dot.classList.remove('on'));
  const follow = () => { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; dot.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(follow); };
  follow();
  document.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('pointerenter', () => dot.classList.add('big'));
    el.addEventListener('pointerleave', () => dot.classList.remove('big'));
  });
}

// Stacked cards: shrink and dim the cards underneath as the next one arrives.
if (!reduce) {
  const cards = [...document.querySelectorAll<HTMLElement>('.stack .card')];
  const update = () => {
    if (innerWidth <= 896) { cards.forEach((c) => { c.style.transform = ''; c.style.filter = ''; }); return; }
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const r = next.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, 1 - (r.top - 120) / innerHeight));
      c.style.transform = `scale(${1 - p * 0.06})`;
      c.style.filter = `brightness(${1 - p * 0.45})`;
    });
    requestAnimationFrame(update);
  };
  if (cards.length) requestAnimationFrame(update);
}

// Copy buttons.
document.querySelectorAll<HTMLButtonElement>('button[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy ?? ''); btn.textContent = 'Copied ✓'; }
    catch { btn.textContent = 'Select & copy'; }
    setTimeout(() => (btn.textContent = 'Copy'), 2000);
  });
});
