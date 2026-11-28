export function initReviews() {
  const section = document.querySelector<HTMLElement>('[data-testimonials]');
  const track = section?.querySelector<HTMLElement>('[data-review-track]');
  const controls = section?.querySelector<HTMLElement>('[data-review-controls]');
  const previous = section?.querySelector<HTMLButtonElement>('[data-review-prev]');
  const next = section?.querySelector<HTMLButtonElement>('[data-review-next]');
  const position = section?.querySelector<HTMLElement>('[data-review-position]');
  if (!track || !controls || !previous || !next || !position) return;
  const cards = Array.from(track.children) as HTMLElement[];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function update() {
    if (!track || !previous || !next || !position || !controls) return;
    const overflowing = track.scrollWidth > track.clientWidth + 2;
    controls.hidden = !overflowing;
    position.hidden = !overflowing;
    previous.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    const first = cards.findIndex((card) => card.offsetLeft + card.offsetWidth > track.scrollLeft + 2);
    const last = cards.findLastIndex((card) => card.offsetLeft < track.scrollLeft + track.clientWidth - 2);
    const label = `${first + 1}–${last + 1} de ${cards.length} avaliações`;
    if (position.textContent !== label) {
      position.textContent = label;
      if (!reduced.matches) position.animate([{ transform: 'translateY(4px)' }, { transform: 'translateY(0)' }], { duration: 180, easing: 'ease-out' });
    }
  }
  function move(direction: number) {
    if (!track) return;
    const distance = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
    track.scrollBy({ left: direction * distance, behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', (event) => {
    if (event.target !== track) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  const observer = new ResizeObserver(update);
  observer.observe(track);
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('pagehide', (event) => { if (!event.persisted) observer.disconnect(); });
  update();
}
