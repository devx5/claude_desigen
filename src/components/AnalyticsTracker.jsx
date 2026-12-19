import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../lib/analytics';

// Sends a page_view on every route change (the site is a single-page app, so the browser never reloads).
export default function AnalyticsTracker() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    // Wait one frame so the new page's <title> is already in place
    const id = requestAnimationFrame(() => trackPageView());
    return () => cancelAnimationFrame(id);
  }, [pathname, search]);

  return null;
}
