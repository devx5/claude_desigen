// Measurement: Google Analytics 4 + Meta Pixel, in one place.
//
// - Scripts load ONLY after the visitor accepts (Egypt data law 151/2020 + GA4 Consent Mode v2),
//   and only when an ID is set. No ID = nothing loads, nothing is sent.
// - The IDs are public (every site shows them in its HTML), so VITE_ variables are fine.
//   Nothing secret lives here. The Meta Conversions API token goes in Laravel later, never here.
// - Pages and components call track('add_to_cart', {...}) with GA4 event names;
//   this file translates each event for Meta.
// - Development: every event is printed in the console as [analytics] so it can be checked.

const GA_ID = (import.meta.env.VITE_GA4_ID || '').trim();
const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID || '').trim();
const CURRENCY = import.meta.env.VITE_CURRENCY || 'EGP';
const DEBUG = import.meta.env.DEV;
const CONSENT_KEY = 'mk_consent_v1';

export const ANALYTICS_CONFIGURED = Boolean(GA_ID || PIXEL_ID);

/* ---------- consent (granted | denied | null = not asked yet) ---------- */

const listeners = new Set();
let consent = readConsent();
let settingsOpen = false;

function readConsent() {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

function emit() {
  listeners.forEach((fn) => fn());
}

export function subscribeConsent(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const getConsent = () => consent;
export const isConsentSettingsOpen = () => settingsOpen;

/** Footer "خيارات الخصوصية" opens the banner again */
export function openConsentSettings() {
  settingsOpen = true;
  emit();
}

export function setConsent(value) {
  consent = value === 'granted' ? 'granted' : 'denied';
  settingsOpen = false;
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
  if (consent === 'granted') {
    loadScripts();
    window.gtag?.('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
    window.fbq?.('consent', 'grant');
    trackPageView(); // the page the visitor is on when they accept
  } else {
    window.gtag?.('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.fbq?.('consent', 'revoke');
  }
  emit();
}

/* ---------- script loading ---------- */

let loaded = false;

function addScript(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadScripts() {
  if (loaded || typeof window === 'undefined' || !ANALYTICS_CONFIGURED) return;
  loaded = true;

  if (GA_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // GA4 needs the real `arguments` object, not an array
      window.dataLayer.push(arguments);
    };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
    window.gtag('js', new Date());
    // Pages are sent by trackPageView on every route change (single-page app)
    window.gtag('config', GA_ID, { send_page_view: false, debug_mode: DEBUG || undefined });
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
  }

  if (PIXEL_ID) {
    // Meta's official loader, written out (no eval, no inline HTML)
    const fbq = function fbqFn(...args) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
    addScript('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
  }
}

// A returning visitor who already accepted: load right away
if (typeof window !== 'undefined' && consent === 'granted') loadScripts();

/* ---------- events ---------- */

const num = (v) => Math.max(0, Math.round((Number(v) || 0) * 100) / 100);

/** Cart line / product -> GA4 item */
export function toAnalyticsItem(item, quantity) {
  if (!item) return null;
  return {
    item_id: String(item.productId ?? item.id ?? item.key ?? ''),
    item_name: String(item.title ?? item.name ?? '').slice(0, 100),
    item_brand: item.brand ? String(item.brand) : undefined,
    item_category: item.category || item.categorySlug || undefined,
    price: num(item.price),
    quantity: Math.max(1, Number(quantity ?? item.quantity) || 1),
  };
}

const itemsValue = (items) => num(items.reduce((s, i) => s + i.price * i.quantity, 0));

// GA4 name -> Meta standard event
function toPixel(name, p) {
  const ids = (p.items || []).map((i) => i.item_id);
  const contents = (p.items || []).map((i) => ({ id: i.item_id, quantity: i.quantity, item_price: i.price }));
  const base = { currency: p.currency, value: p.value, content_ids: ids, contents, content_type: 'product' };
  switch (name) {
    case 'view_item':
      return ['ViewContent', base];
    case 'add_to_cart':
      return ['AddToCart', base];
    case 'add_to_wishlist':
      return ['AddToWishlist', base];
    case 'begin_checkout':
      return ['InitiateCheckout', { ...base, num_items: contents.reduce((s, c) => s + c.quantity, 0) }];
    case 'purchase':
      return ['Purchase', { ...base, num_items: contents.reduce((s, c) => s + c.quantity, 0) }];
    case 'search':
      return ['Search', { search_string: p.search_term }];
    case 'generate_lead':
      return ['Lead', {}];
    case 'sign_up':
      return ['CompleteRegistration', {}];
    default:
      return null; // GA4 only (view_cart, remove_from_cart, login, ...)
  }
}

/**
 * track('add_to_cart', { items: [toAnalyticsItem(product, 1)] })
 * value and currency are filled from the items when missing.
 * Prices here are for reports only; real totals are always the server's.
 */
export function track(name, params = {}) {
  const p = { ...params };
  if (p.items) {
    p.items = p.items.filter(Boolean);
    if (p.value == null) p.value = itemsValue(p.items);
    p.currency = p.currency || CURRENCY;
  }

  if (DEBUG) console.info('[analytics]', name, p, consent === 'granted' ? '' : '(not sent: no consent)');
  if (consent !== 'granted' || !loaded) return;

  window.gtag?.('event', name, p);

  const pixel = PIXEL_ID && toPixel(name, p);
  if (pixel && window.fbq) {
    // eventID lets Meta drop the duplicate when the server (Conversions API) sends the same purchase
    const options = p.transaction_id ? { eventID: String(p.transaction_id) } : undefined;
    window.fbq('track', pixel[0], pixel[1], options);
  }
}

/** Called on every route change (and when the visitor accepts) */
export function trackPageView() {
  if (typeof window === 'undefined') return;
  const params = {
    page_location: window.location.href,
    page_path: window.location.pathname + window.location.search,
    page_title: document.title,
  };
  if (DEBUG) console.info('[analytics]', 'page_view', params, consent === 'granted' ? '' : '(not sent: no consent)');
  if (consent !== 'granted' || !loaded) return;
  window.gtag?.('event', 'page_view', params);
  window.fbq?.('track', 'PageView');
}
