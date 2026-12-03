import { gsap } from 'gsap';

export function initHeroMotion(animateImage = true) {
  const media = gsap.matchMedia();
  let played = false;
  try {
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (played || window.scrollY > 32) return;
      played = true;
      document.body.dataset.heroMotion = 'ready';
      if (!animateImage) return () => { delete document.body.dataset.heroMotion; };
      const hero = gsap.timeline({ defaults: { duration: 0.4, ease: 'power3.out' } });
      hero.from('.hero-picture img', {
        scale: window.innerWidth >= 1100 ? 1.035 : 1.015, duration: 0.65, clearProps: 'transform',
      }, 0);
      const revealFocus = () => {
        hero.progress(1);
      };
      document.querySelector('.hero-actions')?.addEventListener('focusin', revealFocus);
      return () => {
        document.querySelector('.hero-actions')?.removeEventListener('focusin', revealFocus);
        delete document.body.dataset.heroMotion;
      };
    });
  } catch (error) {
    media.revert();
    throw error;
  }
  const cleanup = () => media.revert();
  window.addEventListener('pagehide', (event) => { if (!event.persisted) cleanup(); });
  if (import.meta.hot) import.meta.hot.dispose(cleanup);
}
