import { useEffect, useRef, useState } from 'react';

/**
 * true once the element comes near the screen, then stops watching.
 * Used to start a section's server request only when the visitor scrolls close to it,
 * so visitors who leave early don't cost the server anything.
 *
 * rootMargin '600px': the request starts while the section is still ~600px below the screen,
 * so the data is usually there before the visitor reaches it.
 */
export function useInView({ rootMargin = '600px 0px' } = {}) {
  const ref = useRef(null);
  // Very old browsers without IntersectionObserver: load right away instead of never
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [inView, rootMargin]);

  return [ref, inView];
}
