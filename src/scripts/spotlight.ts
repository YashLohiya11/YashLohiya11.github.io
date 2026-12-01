// Cursor spotlight for every card (styles in base.css, "Card spotlight").
// Only runs on devices with a real pointer, and only while a card is hovered:
// no scroll listeners and no animation loop.
const CARDS = '.proj, .more a, .toolkit, .contact-card, .graph, .stats, .next-proj, .cv-card, .now-panel, .cv-kv div';

export function startSpotlight() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  for (const el of document.querySelectorAll<HTMLElement>(CARDS)) {
    el.classList.add('spot');
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', `${(e.clientX - r.left).toFixed(1)}px`);
      el.style.setProperty('--sy', `${(e.clientY - r.top).toFixed(1)}px`);
    };
    el.addEventListener('pointerenter', (e) => {
      // Jump to the entry point instead of sliding in from the last spot.
      el.style.transition = 'none'; at(e); el.offsetWidth; el.style.transition = '';
      el.classList.add('lit');
    });
    el.addEventListener('pointermove', at, { passive: true });
    el.addEventListener('pointerleave', () => el.classList.remove('lit'));
  }
}
