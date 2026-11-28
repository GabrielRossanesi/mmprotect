export function scheduleMotion() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('scroll', () => {
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      void import('./motion').then(({ initMotion }) => initMotion());
    }
  }, { passive: true, once: true });
}
