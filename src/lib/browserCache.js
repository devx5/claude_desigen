/**
 * Small saved copies in the visitor's browser, so pages open at once and the server is asked less.
 *
 * Only public data goes here (product cards, prices as shown on the site). Nothing secret, and
 * nothing the browser decides: the order total is always worked out again by the server.
 *
 *   readCache(key, { maxAge })  -> { value, savedAt, fresh } or null
 *   writeCache(key, value)
 *
 * storage: 'local' survives closing the browser, 'session' lasts for this tab only.
 * VERSION goes up whenever the saved shape changes, so old copies are ignored.
 */
const VERSION = 1;
const PREFIX = `mk_cache_v${VERSION}:`;

function store(kind) {
  try {
    return kind === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null; // private mode or storage blocked: work without a cache
  }
}

export function readCache(key, { maxAge = 5 * 60 * 1000, storage = 'local', keepFor = 24 * 60 * 60 * 1000 } = {}) {
  const s = store(storage);
  if (!s) return null;
  try {
    const raw = s.getItem(PREFIX + key);
    if (!raw) return null;
    const { value, savedAt } = JSON.parse(raw);
    const age = Date.now() - Number(savedAt);
    if (!(age >= 0) || age > keepFor) {
      s.removeItem(PREFIX + key);
      return null;
    }
    return { value, savedAt, fresh: age < maxAge };
  } catch {
    return null;
  }
}

export function writeCache(key, value, { storage = 'local' } = {}) {
  const s = store(storage);
  if (!s) return;
  const data = JSON.stringify({ value, savedAt: Date.now() });
  try {
    s.setItem(PREFIX + key, data);
  } catch {
    // Storage full: drop our old copies and try once more, otherwise just skip saving
    try {
      Object.keys(s).filter((k) => k.startsWith('mk_cache_')).forEach((k) => s.removeItem(k));
      s.setItem(PREFIX + key, data);
    } catch {
      /* no cache this time */
    }
  }
}
