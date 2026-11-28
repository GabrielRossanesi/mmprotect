export function scheduleMarquee() {
  const section = document.querySelector<HTMLElement>('[data-insurers]');
  if (!section) return;
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      void import('./marquee-motion').then(({ initMarquee }) => initMarquee(section));
    }
  }, { rootMargin: '160px' });
  observer.observe(section);
}
