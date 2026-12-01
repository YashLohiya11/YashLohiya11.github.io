// Custom page scrollbar for the home page on desktop (mouse or trackpad).
//
// The native scrollbar is hidden there and this one takes its place on the
// right edge: a slim track with a mark for each section, and a tangerine to
// gold thumb. While you scroll (or hover the bar) a small label rides next to
// the thumb with the section you're in. You can drag the thumb, click the
// track to jump there, or click a section mark. Touch screens keep the
// system scrollbar, and keyboard scrolling is untouched.
//
// It is fed by progress.ts: positions are measured only when the layout
// changes, and a scroll frame writes two transforms.

type Sec = { label: string; index: number; id: string };

export function startScrollbar(secs: Sec[]) {
  if (!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 64rem)').matches) return null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const bar = document.createElement('div');
  bar.className = 'sbar';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML =
    '<div class="sbar-track"></div>' +
    secs.map((s, i) => `<button type="button" tabindex="-1" class="sbar-mark" data-i="${i}"><span>${String(s.index).padStart(2, '0')}&nbsp; ${s.label}</span></button>`).join('') +
    '<div class="sbar-thumb"><span class="sbar-tag"><b></b><i></i></span></div>';
  document.body.append(bar);
  root.classList.add('has-sbar');

  const track = bar.querySelector<HTMLElement>('.sbar-track')!;
  const thumb = bar.querySelector<HTMLElement>('.sbar-thumb')!;
  const tagNum = bar.querySelector<HTMLElement>('.sbar-tag b')!;
  const tagName = bar.querySelector<HTMLElement>('.sbar-tag i')!;
  const marks = [...bar.querySelectorAll<HTMLElement>('.sbar-mark')];

  let trackTop = 0, trackH = 1, thumbH = 40, max = 1, anchors: number[] = [];
  let idle = 0;

  const thumbY = (y: number) => (y / max) * (trackH - thumbH);

  const measure = (a: number[], m: number) => {
    anchors = a; max = m;
    const r = track.getBoundingClientRect();
    trackTop = r.top; trackH = r.height;
    const doc = max + innerHeight;
    thumbH = Math.max(44, Math.round((innerHeight / doc) * trackH));
    thumb.style.height = `${thumbH}px`;
    // Each mark sits where the thumb's centre is when that section begins.
    marks.forEach((el, i) => { el.style.transform = `translateY(${(thumbY(anchors[i] ?? 0) + thumbH / 2).toFixed(1)}px)`; });
  };

  const update = (y: number) => {
    thumb.style.transform = `translateY(${thumbY(y).toFixed(1)}px)`;
    // Show the section label while scrolling, then let it fade.
    bar.classList.add('moving');
    clearTimeout(idle);
    idle = window.setTimeout(() => bar.classList.remove('moving'), 1100);
  };

  let current = -1;
  const active = (i: number) => {
    if (i === current) return;
    current = i;
    marks.forEach((el, j) => { el.classList.toggle('now', j === i); el.classList.toggle('past', j < i); });
    tagNum.textContent = String(secs[i].index).padStart(2, '0');
    tagName.textContent = secs[i].label;
    if (!reduce && current >= 0) thumb.animate([{ filter: 'brightness(1.6)' }, { filter: 'none' }], { duration: 500, easing: 'ease-out' });
  };

  // Drag the thumb.
  let grab = -1;
  thumb.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    grab = e.clientY - (trackTop + thumbY(scrollY));
    thumb.setPointerCapture(e.pointerId);
    bar.classList.add('dragging');
  });
  thumb.addEventListener('pointermove', (e) => {
    if (grab < 0) return;
    const t = (e.clientY - trackTop - grab) / (trackH - thumbH);
    scrollTo({ top: Math.min(1, Math.max(0, t)) * max, behavior: 'instant' });
  });
  const release = () => { grab = -1; bar.classList.remove('dragging'); };
  thumb.addEventListener('pointerup', release);
  thumb.addEventListener('pointercancel', release);

  // Click the track: jump so the thumb centres on that point.
  track.addEventListener('click', (e) => {
    const t = (e.clientY - trackTop - thumbH / 2) / (trackH - thumbH);
    scrollTo({ top: Math.min(1, Math.max(0, t)) * max, behavior: reduce ? 'instant' : 'smooth' });
  });
  // Click a section mark: go to that section.
  marks.forEach((el, i) => el.addEventListener('click', () => {
    const behavior = reduce ? 'instant' : 'smooth';
    if (i === 0) scrollTo({ top: 0, behavior });
    else document.getElementById(secs[i].id)?.scrollIntoView({ behavior });
  }));

  return { measure, update, active };
}
