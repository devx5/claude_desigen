import { useEffect, useState } from 'react';

/** The value, but only after it stopped changing for `delay` ms (typing -> one search, not one per letter). */
export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
