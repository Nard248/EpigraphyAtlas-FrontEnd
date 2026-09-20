import { useCallback, useEffect, useState } from 'react';
import { api, getAuthToken, setAuthToken, SIGNED_OUT_EVENT, type AdminUser } from '../../api';

/**
 * The editor's session.
 *
 * The password is checked by the backend, which issues a token; that token is what authorises
 * every write. Nothing here decides who may edit — this panel only holds the token and shows
 * the sign-in form when there is none. (It used to compare against a password compiled into
 * the bundle, which anyone could read and which the API never asked for anyway.)
 */
export function useAdminAuth() {
  const [user, setUser] = useState<AdminUser | null>(null);
  // "checking" while a stored token is verified, so the panel does not flash the sign-in form
  const [checking, setChecking] = useState(() => !!getAuthToken());

  // the server may stop accepting the token mid-session; then the form comes back
  useEffect(() => {
    const onSignedOut = () => setUser(null);
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  }, []);

  useEffect(() => {
    if (!getAuthToken()) return;
    let cancelled = false;
    api.me()
      .then(({ user: current }) => {
        if (!cancelled) setUser(current);
      })
      .catch(() => {
        setAuthToken(null);                 // expired, withdrawn, or the server forgot it
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Returns null when signed in, or a message to show the editor. */
  const login = useCallback(async (username: string, password: string): Promise<string | null> => {
    try {
      const { user: signedIn } = await api.login(username, password);
      setUser(signedIn);
      return null;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign-in failed';
      return message === 'Validation error' ? 'Wrong username or password.' : message;
    }
  }, []);

  const logout = useCallback(async () => {
    await api.logout().catch(() => undefined);
    setUser(null);
  }, []);

  return { authenticated: !!user, user, checking, login, logout };
}
