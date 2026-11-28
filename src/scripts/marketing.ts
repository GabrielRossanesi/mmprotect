type MarketingIds = { gtm: string; ga4: string; ads: string; meta: string };
type Preferences = { analytics: boolean; ads: boolean };
type EventName = 'whatsapp_click' | 'quote_form_start' | 'quote_form_submit' | 'quote_cta_click' | 'contact_click' | 'coverage_view' | 'faq_open';
type EventDetails = { cta_location?: string; lead_type?: string; faq_id?: string };
type MetaQueue = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  push?: MetaQueue;
  loaded?: boolean;
  version?: string;
  queue: unknown[][];
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: MetaQueue;
    _fbq?: MetaQueue;
  }
}

const consentKey = 'mmprotect-preferencias-v1';
const attributionKey = 'mmprotect-campanha-v1';
const attributionKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
const denied: Preferences = { analytics: false, ads: false };
let preferences: Preferences | null = null;
let ids: MarketingIds | undefined;
let active = false;
let attribution: Record<string, string> = {};

function readAttribution(values: URLSearchParams) {
  const result: Record<string, string> = {};
  for (const key of attributionKeys) {
    const value = values.get(key)?.trim();
    if (value && /^[a-z\d][a-z\d_.-]{0,79}$/i.test(value) && !/\d{8,}/.test(value)) result[key] = value;
  }
  return result;
}

function loadScript(src: string) {
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.referrerPolicy = 'strict-origin';
  document.head.append(script);
}

function loadTags() {
  if (!ids || !preferences || active) return;
  const { analytics, ads } = preferences;
  const useGtm = Boolean(ids.gtm && analytics && ads);
  const googleIds = [analytics && ids.ga4, ads && ids.ads].filter((id): id is string => Boolean(id));
  if (!useGtm && !googleIds.length && !(ads && ids.meta)) return;

  const current = new URL(window.location.href);
  if (current.search) {
    current.search = '';
    window.history.replaceState(window.history.state, '', current);
  }
  active = true;
  window.gtag = function () {
    // Google tags consume the arguments object in the shared queue.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };

  const choice = {
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_storage: ads ? 'granted' : 'denied',
    ad_user_data: ads ? 'granted' : 'denied',
    ad_personalization: ads ? 'granted' : 'denied',
  };
  window.gtag('consent', 'default', choice);

  if (useGtm) {
    window.dataLayer?.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${ids.gtm}`);
    return;
  }

  if (googleIds.length) {
    window.gtag('js', new Date());
    const referrer = document.referrer ? new URL(document.referrer).origin : '';
    window.gtag('set', { page_location: current.origin + current.pathname, page_referrer: referrer });
    for (const id of googleIds) window.gtag('config', id, { send_page_view: id === ids.ga4 });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${googleIds[0]}`);
  }

  if (ads && ids.meta) {
    const queue: MetaQueue = (...args) => {
      if (queue.callMethod) queue.callMethod(...args);
      else queue.queue.push(args);
    };
    queue.push = queue;
    queue.queue = [];
    queue.loaded = true;
    queue.version = '2.0';
    window.fbq = window._fbq = queue;
    queue('set', 'autoConfig', false, ids.meta);
    queue('init', ids.meta);
    queue('track', 'PageView');
    loadScript('https://connect.facebook.net/pt_BR/fbevents.js');
  }
}

function syncAttribution() {
  if (!preferences?.analytics && !preferences?.ads) {
    attribution = {};
    try { sessionStorage.removeItem(attributionKey); } catch { /* Storage may be disabled. */ }
    return;
  }

  const incoming = readAttribution(new URLSearchParams(window.location.search));
  try {
    attribution = Object.keys(incoming).length ? incoming : readAttribution(new URLSearchParams(sessionStorage.getItem(attributionKey) ?? ''));
    sessionStorage.setItem(attributionKey, new URLSearchParams(attribution).toString());
  } catch {
    if (Object.keys(incoming).length) attribution = incoming;
  }
}

export function track(event: EventName, details: EventDetails = {}) {
  if (ids && !preferences?.analytics && !preferences?.ads) return;
  const data = { ...attribution, ...details };
  window.dataLayer?.push({ event, ...data });
  if (preferences?.analytics && ids?.ga4 && !(ids.gtm && preferences.ads)) {
    window.gtag?.('event', event, { ...data, send_to: ids.ga4 });
  }
}

export function initMarketing() {
  window.dataLayer ??= [];
  const config = document.body.dataset.marketing;
  if (!config) return;
  ids = JSON.parse(config) as MarketingIds;

  try {
    const stored: unknown = JSON.parse(localStorage.getItem(consentKey) ?? 'null');
    if (stored && typeof stored === 'object' && 'analytics' in stored && typeof stored.analytics === 'boolean' && 'ads' in stored && typeof stored.ads === 'boolean') {
      preferences = { analytics: stored.analytics, ads: stored.ads };
    }
  } catch { /* Start with no choice when preferences cannot be read. */ }

  const banner = document.querySelector<HTMLElement>('[data-consent-banner]');
  const dialog = document.querySelector<HTMLDialogElement>('[data-consent-dialog]');
  const form = document.querySelector<HTMLFormElement>('[data-consent-form]');
  if (!banner || !dialog || !form) return;
  const analyticsEnabled = Boolean(ids.gtm || ids.ga4);
  const adsEnabled = Boolean(ids.gtm || ids.ads || ids.meta);
  banner.hidden = preferences !== null;
  syncAttribution();
  loadTags();

  function save(next: Preferences) {
    const restart = active && (preferences?.analytics !== next.analytics || preferences?.ads !== next.ads);
    preferences = next;
    try {
      localStorage.setItem(consentKey, JSON.stringify(next));
    } catch { /* Respect the choice for this page even without storage. */ }
    syncAttribution();
    if (banner) banner.hidden = true;
    if (dialog?.open) dialog.close();

    if (restart) {
      window.gtag?.('consent', 'update', {
        analytics_storage: next.analytics ? 'granted' : 'denied',
        ad_storage: next.ads ? 'granted' : 'denied',
        ad_user_data: next.ads ? 'granted' : 'denied',
        ad_personalization: next.ads ? 'granted' : 'denied',
      });
      if (!next.ads) window.fbq?.('consent', 'revoke');
      window.location.reload();
      return;
    }
    loadTags();
  }

  document.querySelectorAll<HTMLButtonElement>('[data-open-consent]').forEach((button) => {
    button.addEventListener('click', () => {
      form.reset();
      const analytics = form.querySelector<HTMLInputElement>('[name="analytics"]');
      const ads = form.querySelector<HTMLInputElement>('[name="ads"]');
      if (analytics) analytics.checked = preferences?.analytics ?? false;
      if (ads) ads.checked = preferences?.ads ?? false;
      dialog.showModal();
    });
  });
  document.querySelector('[data-allow-consent]')?.addEventListener('click', () => save({ analytics: analyticsEnabled, ads: adsEnabled }));
  document.querySelector('[data-reject-consent]')?.addEventListener('click', () => save(denied));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const chosen = new FormData(form);
    save({ analytics: chosen.has('analytics'), ads: chosen.has('ads') });
  });
}
