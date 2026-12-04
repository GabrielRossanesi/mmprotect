import { gsap } from 'gsap';

export function initMarquee(section: HTMLElement) {
  const track = section.querySelector<HTMLElement>('[data-marquee-track]');
  const group = section.querySelector<HTMLElement>('[data-marquee-group]');
  const windowElement = section.querySelector<HTMLElement>('[data-marquee-window]');
  const button = section.querySelector<HTMLButtonElement>('[data-marquee-pause]');
  if (!track || !group || !windowElement || !button) return;
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    let tween: gsap.core.Tween | undefined;
    let manuallyPaused = false;
    let visible = true;
    const sync = () => {
      const pause = manuallyPaused || !visible || document.hidden || section.matches(':hover') || section.contains(document.activeElement);
      tween?.paused(pause);
    };
    function rebuild() {
      if (!track || !group || !windowElement) return;
      const progress = tween?.progress() ?? 0;
      tween?.kill();
      track.querySelectorAll('[data-clone]').forEach((copy) => copy.remove());
      const distance = group.getBoundingClientRect().width;
      if (!distance) return;
      const copies = Math.ceil(windowElement.clientWidth / distance) + 1;
      for (let i = 0; i < copies; i++) {
        const copy = group.cloneNode(true) as HTMLElement;
        copy.removeAttribute('data-marquee-group');
        copy.dataset.clone = '';
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        track.append(copy);
      }
      tween = gsap.fromTo(track, { x: 0 }, { x: -distance, duration: distance / 38, repeat: -1, ease: 'none' });
      tween.progress(progress);
      sync();
    }
    const toggle = () => {
      manuallyPaused = !manuallyPaused;
      button.setAttribute('aria-pressed', String(manuallyPaused));
      button.setAttribute('aria-label', manuallyPaused ? 'Retomar movimento' : 'Pausar movimento');
      sync();
    };
    button.hidden = false;
    button.addEventListener('click', toggle);
    section.addEventListener('mouseenter', sync);
    section.addEventListener('mouseleave', sync);
    section.addEventListener('focusin', sync);
    const blur = () => { queueMicrotask(sync); };
    section.addEventListener('focusout', blur);
    document.addEventListener('visibilitychange', sync);
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    visibility.observe(section);
    const resize = new ResizeObserver(rebuild);
    resize.observe(windowElement);
    resize.observe(group);
    section.dataset.animated = '';
    rebuild();
    return () => {
      tween?.kill();
      resize.disconnect();
      visibility.disconnect();
      button.hidden = true;
      button.removeEventListener('click', toggle);
      section.removeEventListener('mouseenter', sync);
      section.removeEventListener('mouseleave', sync);
      section.removeEventListener('focusin', sync);
      section.removeEventListener('focusout', blur);
      document.removeEventListener('visibilitychange', sync);
      track.querySelectorAll('[data-clone]').forEach((copy) => copy.remove());
      gsap.set(track, { clearProps: 'transform' });
      delete section.dataset.animated;
    };
  });
  window.addEventListener('pagehide', (event) => { if (!event.persisted) media.revert(); });
}
