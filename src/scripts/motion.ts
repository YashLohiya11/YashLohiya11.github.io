// Light, purposeful motion: header state, fade-in on scroll, count-up
// numbers and copy-to-clipboard. Everything is skipped for reduced motion.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
root.classList.add('js');

// Header gains a border once the page scrolls.
const header = document.querySelector('.site-header');
// Uses an observer on a 1px marker instead of a scroll listener, so
// scrolling runs no JavaScript at all.
const marker = document.createElement('div');
marker.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none';
document.body.prepend(marker);
new IntersectionObserver(([e]) => header?.classList.toggle('scrolled', !e.isIntersecting)).observe(marker);

// Count-up for numbers like "99.3%" or "8.63".
function countUp(el: HTMLElement) {
  const raw = el.dataset.count ?? el.textContent ?? '';
  const m = raw.match(/^([^\d]*)([\d.]+)(.*)$/);
  if (!m || reduce) return;
  const [, pre, num, post] = m;
  const target = parseFloat(num);
  const dec = (num.split('.')[1] ?? '').length;
  const isYear = !dec && target > 1900 && target < 2100;
  const from = isYear ? target - 12 : 0;
  const t0 = performance.now();
  const dur = 1100;
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = pre + (from + (target - from) * e).toFixed(dec) + post;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = raw;
  };
  requestAnimationFrame(step);
}

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      el.classList.add('in');
      el.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
      if (el.matches('[data-count]')) countUp(el);
      io.unobserve(el);
    }
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Run the looping project diagrams only while they are on screen.
const visIO = new IntersectionObserver((entries) => {
  for (const e of entries) e.target.classList.toggle('playing', e.isIntersecting);
}, { rootMargin: '100px 0px' });
document.querySelectorAll('.proj-vis').forEach((el) => visIO.observe(el));

// Copy email.
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
      const old = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(() => (btn.textContent = old), 1600);
    } catch { /* clipboard blocked: the mailto link still works */ }
  });
});
