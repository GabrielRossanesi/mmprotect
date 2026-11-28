import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const motion = gsap.matchMedia();

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    for (const element of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
      if (element.getBoundingClientRect().top < window.innerHeight) continue;
      gsap.from(element, {
        y: 15, duration: 0.4, ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 94%', once: true },
        clearProps: 'transform',
      });
    }

    const journey = document.querySelector('.journey-list');
    if (journey && journey.getBoundingClientRect().top > window.innerHeight) {
      gsap.from('[data-step]', {
        y: 12, duration: 0.38, stagger: 0.075, ease: 'power2.out',
        scrollTrigger: { trigger: journey, start: 'top 92%', once: true },
        clearProps: 'transform',
      });
    }
  });

  motion.add('(min-width: 1100px) and (prefers-reduced-motion: no-preference)', () => {
    for (const selector of ['.hero-picture', '.closing-image']) {
      const image = document.querySelector(selector);
      if (!image) continue;
      gsap.to(image, {
        yPercent: 3, scale: 1.045, ease: 'none',
        scrollTrigger: { trigger: image.parentElement, start: 'top top', end: 'bottom top', scrub: 1 },
      });
    }
  });

  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) motion.revert();
  });
}
