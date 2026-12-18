import { useCallback, useState } from 'react';
import { AUTH_READY, AuthUnavailableError, authErrorMessage } from '../services/auth';

/**
 * Local development without Laravel: the forms can be clicked through (send code -> code step)
 * so the UI can be reviewed, but nothing is sent and nobody gets signed in.
 * This never runs in a production build.
 */
export const AUTH_PREVIEW = import.meta.env.DEV && !AUTH_READY;

/**
 * const { loading, error, setError, unavailable, run } = useAuthAction();
 * const ok = await run(async () => { ... }, { context: 'phone', preview: () => setStep('code') });
 */
export function useAuthAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unavailable, setUnavailable] = useState(false);

  const run = useCallback(async (fn, { context, preview } = {}) => {
    setError('');
    setLoading(true);
    try {
      await fn();
      return true;
    } catch (e) {
      if (e instanceof AuthUnavailableError) {
        if (AUTH_PREVIEW && preview) {
          preview();
          return true;
        }
        setUnavailable(true);
      } else {
        setError(authErrorMessage(e, { context }));
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, setError, unavailable, run };
}
