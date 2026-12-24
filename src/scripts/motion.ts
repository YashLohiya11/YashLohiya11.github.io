// Header state, fade-in on scroll and the copy button.

// Styles that hide something until it scrolls in need this class, so a page
// whose scripts don't load shows everything.
document.documentElement.classList.add('js');

// Header gains a border once the page scrolls.
const header = document.querySelector('.site-header');
// Uses an observer on a 1px marker instead of a scroll listener, so
// scrolling runs no JavaScript at all.
const marker = document.createElement('div');
marker.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none';
document.body.prepend(marker);
new IntersectionObserver(([e]) => header?.classList.toggle('scrolled', !e.isIntersecting)).observe(marker);

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Copy the email address. The button says "Copied" for a moment, in its label
// too, so screen readers hear it.
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  const text = btn.textContent, label = btn.getAttribute('aria-label') ?? '';
  let timer = 0;
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy!); }
    catch { return; /* clipboard blocked: the mailto link still works */ }
    btn.textContent = 'Copied';
    btn.setAttribute('aria-label', 'Copied');
    clearTimeout(timer);
    timer = window.setTimeout(() => { btn.textContent = text; btn.setAttribute('aria-label', label); }, 1600);
  });
});
