import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContextValue';
import { fetchMe, logout } from '../services/auth';

/**
 * Who is signed in. The session itself is an httpOnly cookie set by Laravel, so the only thing
 * kept here is the user object returned by /me (never a token, never in localStorage).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchMe().then((me) => {
      if (!alive) return;
      setUser(me);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ user, ready, setUser, signOut }), [user, ready, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
