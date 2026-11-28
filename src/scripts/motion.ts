import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const media = gsap.matchMedia();

  try {
    media.add({
      desktop: '(min-width: 1100px)',
      mobile: '(max-width: 1099px)',
      reduced: '(prefers-reduced-motion: reduce)',
    }, (context) => {
      if (context.conditions?.reduced) return;
      const desktop = Boolean(context.conditions?.desktop);
      const splits: SplitText[] = [];
      document.body.dataset.motion = 'ready';

      for (const heading of document.querySelectorAll<HTMLElement>('main h2')) {
        if (heading.closest('.insurers') || heading.getBoundingClientRect().top < window.innerHeight * 0.7) continue;
        splits.push(SplitText.create(heading, {
          type: 'lines', mask: 'lines', autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 100, stagger: 0.09, duration: 0.8, ease: 'power4.out',
              scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
            });
          },
        }));
      }

      const intro = document.querySelector<HTMLElement>('.intro-image');
      if (intro) {
        gsap.fromTo(intro, { clipPath: desktop ? 'inset(0 100% 0 0)' : 'inset(0 0 24% 0)' }, {
          clipPath: 'inset(0 0 0 0)', duration: 1.05, ease: 'power3.inOut',
          scrollTrigger: { trigger: intro, start: 'top 88%', once: true }, clearProps: 'clipPath',
        });
        gsap.fromTo('.intro-image img', { scale: 1.13 }, {
          scale: desktop ? 1.07 : 1, duration: 1.3, ease: 'power3.out',
          scrollTrigger: { trigger: intro, start: 'top 88%', once: true },
        });
      }

      for (const item of document.querySelectorAll<HTMLElement>('.coverage-item, .principles li, .review-card')) {
        const siblings = Array.from(item.parentElement?.children ?? []);
        const columns = desktop ? (item.matches('.review-card') ? 3 : 4) : window.innerWidth >= 600 ? 2 : 1;
        const delay = item.matches('.coverage-item, .review-card') ? (siblings.indexOf(item) % columns) * 0.09 : 0;
        gsap.from(item, {
          y: item.matches('.review-card') ? 36 : desktop ? 56 : 32,
          duration: 0.85, delay, ease: 'power3.out',
          scrollTrigger: { trigger: item, start: 'top 92%', once: true }, clearProps: 'transform',
        });
        if (item.matches('.review-card')) {
          gsap.from(item.querySelectorAll('.review-star'), {
            y: 10, stagger: 0.08, duration: 0.55, delay, ease: 'power2.out',
            scrollTrigger: { trigger: item, start: 'top 92%', once: true }, clearProps: 'transform',
          });
        }
      }

      const journey = document.querySelector<HTMLElement>('.journey-list');
      const steps = gsap.utils.toArray<HTMLElement>('[data-step]');
      if (journey) {
        journey.dataset.motion = '';
        const horizontal = window.matchMedia('(min-width: 768px)').matches;
        gsap.fromTo('.journey-progress-fill', { scaleX: horizontal ? 0 : 1, scaleY: horizontal ? 1 : 0 }, {
          scaleX: 1, scaleY: 1, ease: 'none',
          scrollTrigger: { trigger: journey, start: 'top 78%', end: 'bottom 45%', scrub: 0.4 },
        });
        steps.forEach((step) => {
          ScrollTrigger.create({
            trigger: step, start: 'top 74%', end: 'bottom top',
            toggleClass: { targets: step, className: 'step-active' },
          });
          gsap.from(step.querySelectorAll('h3, p'), {
            x: horizontal ? 0 : 28, y: horizontal ? 36 : 0,
            stagger: 0.1, duration: 0.8, ease: 'power3.out',
            scrollTrigger: { trigger: step, start: 'top 86%', once: true }, clearProps: 'transform',
          });
        });
      }

      gsap.from('.about-mark svg', {
        scale: 0.82, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.about-mark', start: 'top 88%', once: true }, clearProps: 'transform',
      });
      gsap.from('.quote-form', {
        x: desktop ? 48 : 0, y: desktop ? 0 : 32, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.quote-form', start: 'top 92%', once: true }, clearProps: 'transform',
      });
      gsap.from('.closing .button', {
        y: 40, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.closing', start: 'top 70%', once: true }, clearProps: 'transform',
      });
      gsap.from('.closing-image', {
        scale: 1.14, duration: 1.4, ease: 'power3.out',
        scrollTrigger: { trigger: '.closing', start: 'top 92%', once: true },
      });

      if (desktop) {
        gsap.fromTo('.hero-picture', { scale: 1.065, yPercent: -1 }, {
          yPercent: 2, ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
        });
        gsap.fromTo('.intro-image img', { yPercent: -3 }, {
          yPercent: 3, ease: 'none',
          scrollTrigger: { trigger: '.intro-image', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        });
      }

      const focus = (event: FocusEvent) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const containers = [target, ...Array.from(document.querySelectorAll('.coverage-item, .quote-form, .hero-actions > a')).filter((item) => item.contains(target))];
        for (const animation of gsap.getTweensOf(containers)) animation.progress(1);
      };
      document.addEventListener('focusin', focus);
      ScrollTrigger.refresh();
      return () => {
        document.removeEventListener('focusin', focus);
        splits.forEach((split) => split.revert());
        delete document.body.dataset.motion;
        if (journey) delete journey.dataset.motion;
        steps.forEach((step) => step.classList.remove('step-active'));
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
