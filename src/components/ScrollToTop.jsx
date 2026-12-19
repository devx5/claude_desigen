import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Where the visitor was on each page of this tab, so Back/Forward return to the same spot
const SCROLL_KEY = 'mk_scroll_v1';
function readPositions() {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}');
  } catch {
    return {};
  }
}
function savePosition(key, y) {
  try {
    const all = readPositions();
    delete all[key];
    all[key] = Math.round(y);
    const keys = Object.keys(all);
    if (keys.length > 50) delete all[keys[0]];
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(all));
  } catch {
    /* storage blocked: Back just opens at the top */
  }
}

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  // A page opened by typing its address (or a new load) has the key "default", the same for every
  // address, so the address is part of the key: one page's spot is never used on another.
  const spotKey = `${key}|${pathname}`;

  // Keep this page's position up to date while the visitor scrolls (once per frame at most)
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Only while this page is still the current one: during a page change the browser scrolls
        // (new, shorter page) before this listener is removed, and that must not overwrite the spot.
        if ((window.history.state?.key ?? 'default') !== key) return;
        savePosition(spotKey, window.scrollY);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [key, spotKey]);

  // Links like /account#orders: scroll to that part once the page (loaded lazily) has rendered it
  useEffect(() => {
    if (!hash) return undefined;
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    const timer = setInterval(() => {
      const el = document.getElementById(id);
      tries += 1;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        clearInterval(timer);
      } else if (tries > 30) {
        clearInterval(timer);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [pathname, hash]);

  useEffect(() => {
    // 1. منع المتصفح من استعادة مكان السكرول القديم تلقائياً عند التحديث أو الرجوع
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // Back/Forward: return to where she was, waiting (up to 2 s) for the page to be tall enough
    const saved = navigationType === 'POP' ? readPositions()[spotKey] : undefined;
    if (saved > 0) {
      let tries = 0;
      const timer = setInterval(() => {
        tries += 1;
        const reachable = document.documentElement.scrollHeight - window.innerHeight >= saved;
        if (reachable || tries > 20) {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
          clearInterval(timer);
        }
      }, 100);
      return () => clearInterval(timer);
    }

    // 2. إرجاع النافذة الرئيسية للأعلى فوراً
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant' // بدون حركة بطيئة لضمان السرعة
    });

    // 3. إجبار عناصر الجذر والحاويات على الصعود للقمة (في حال كان السكرول داخل عنصر فرعي)
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const rootElement = document.getElementById('root') || document.querySelector('.app');
    if (rootElement) {
      rootElement.scrollTop = 0;
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per page change; spotKey and type are read at that moment
  }, [pathname]);

  return null;
}