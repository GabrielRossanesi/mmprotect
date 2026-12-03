import { initMarketing, track } from './marketing';
import { initQuote } from './quote';

function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const menu = header?.querySelector<HTMLDetailsElement>('[data-mobile-menu]');
  const button = menu?.querySelector('summary');
  const nav = menu?.querySelector('nav');
  if (!header || !menu || !button || !nav) return;
  const desktop = window.matchMedia('(min-width: 1100px)');

  const markScroll = () => { header.toggleAttribute('data-scrolled', window.scrollY > 24); };
  markScroll();
  header.setAttribute('data-scroll-ready', '');
  const measureHeader = () => {
    document.documentElement.style.setProperty('--header-measured', `${header.getBoundingClientRect().height}px`);
  };
  const resize = new ResizeObserver(measureHeader);
  resize.observe(header);
  measureHeader();
  window.addEventListener('pagehide', (event) => { if (!event.persisted) resize.disconnect(); });
  window.addEventListener('scroll', markScroll, { passive: true });
  desktop.addEventListener('change', () => { menu.open = false; });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      button.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (menu.open && event.target instanceof Node && !header.contains(event.target)) menu.open = false;
  });
  nav.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !menu.open) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    const target = link.pathname === window.location.pathname && document.getElementById(link.hash.slice(1));
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    menu.open = false;
  });
}

export function initSite() {
  initHeader();
  initMarketing();
  initQuote();

  document.querySelectorAll<HTMLAnchorElement>('[data-contact], [data-whatsapp]').forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.whatsapp) track('whatsapp_click', { cta_location: link.dataset.whatsapp });
      else {
        const quote = link.pathname === '/' && link.hash === '#cotacao';
        track(quote ? 'quote_cta_click' : 'contact_click', { cta_location: link.dataset.contact });
      }
    });
  });

  document.querySelectorAll<HTMLDetailsElement>('[data-faq]').forEach((entry) => {
    entry.addEventListener('toggle', () => {
      if (entry.open) track('faq_open', { faq_id: entry.dataset.faq });
    });
  });

  const area = document.querySelector('#coberturas .section-heading');
  if (area) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) {
        track('coverage_view', { cta_location: 'coverage' });
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(area);
  }
}
