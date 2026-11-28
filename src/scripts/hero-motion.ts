import { gsap } from 'gsap';

export function initHeroMotion() {
  const media = gsap.matchMedia();
  let played = false;
  try {
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (played || window.scrollY > 32) return;
      played = true;
      document.body.dataset.heroMotion = 'ready';
      const hero = gsap.timeline({ defaults: { duration: 0.85, ease: 'power3.out' } });
      hero.from('.hero-picture img', {
        scale: window.innerWidth >= 1100 ? 1.09 : 1.045, duration: 1.4, clearProps: 'transform',
      }, 0)
        .from('[data-header] .brand', { y: -18, clipPath: 'inset(0 100% 0 0)', clearProps: 'transform,clipPath' }, 0)
        .from('[data-header] .desktop-nav > a, [data-header] .menu-button', { y: -16, stagger: 0.08, clearProps: 'transform' }, 0.06)
        .from('.hero-inner > p', { y: 32, duration: 0.75, clearProps: 'transform' }, 0.12)
        .from('.hero-actions > a', { y: 36, stagger: 0.1, clearProps: 'transform' }, 0.2);
      hero.from('.hero-line', { yPercent: 110, duration: 0.85, stagger: 0.1, ease: 'power4.out' }, 0);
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
