(() => {
  for (const section of document.querySelectorAll('[data-carousel]')) {
  const track = section.querySelector('.featured-track');
  const controls = section.querySelector('.featured-controls');
  if (!track || !controls) continue;
  const prev = controls.querySelector('[data-prev]'), next = controls.querySelector('[data-next]');
  const sync = () => {
    const limit = track.scrollWidth - track.clientWidth;
    controls.hidden = limit < 2;
    prev.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft >= limit - 2;
  };
  const move = (direction) => {
    const card = track.firstElementChild;
    if (!card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({left: direction * (card.getBoundingClientRect().width + gap),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', (event) => {
    if (event.target !== track || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  track.addEventListener('scroll', sync, {passive:true});
  new ResizeObserver(sync).observe(track);
  sync();
  }
})();