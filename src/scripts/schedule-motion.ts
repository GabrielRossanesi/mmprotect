export function scheduleMotion() {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let started = false;
  const start = async () => {
    if (started || preference.matches) return;
    started = true;
    try {
      const photograph = document.querySelector<HTMLImageElement>('.hero-picture img');
      await Promise.all([document.fonts.ready, photograph?.decode().catch(() => undefined)]);
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (preference.matches) { started = false; return; }
      const { initHeroMotion } = await import('./hero-motion');
      // Keep already-painted content steady when assets arrive late.
      initHeroMotion(performance.now() < 600);
    } catch {
      // Content retains its server-rendered appearance if motion cannot start.
      started = false;
    }
  };
  void start();
  let scrollStarted = false;
  const startScroll = () => {
    if (scrollStarted || preference.matches) return;
    scrollStarted = true;
    void import('./motion').then(({ initMotion }) => initMotion()).catch(() => { scrollStarted = false; });
  };
  window.addEventListener('scroll', startScroll, { passive: true });
  const changed = () => {
    void start();
    if (window.scrollY > 0) startScroll();
  };
  preference.addEventListener('change', changed);
  const cleanup = () => {
    preference.removeEventListener('change', changed);
    window.removeEventListener('scroll', startScroll);
  };
  window.addEventListener('pagehide', (event) => { if (!event.persisted) cleanup(); });
  if (import.meta.hot) import.meta.hot.dispose(cleanup);
}
