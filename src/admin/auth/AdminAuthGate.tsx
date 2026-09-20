import { useState } from 'react';
import { useAdminAuth } from '../hooks/useAdminAuth';
import './AdminAuthGate.css';

interface AdminAuthGateProps {
  children: React.ReactNode;
}

export default function AdminAuthGate({ children }: AdminAuthGateProps) {
  const { authenticated, checking, login } = useAdminAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (checking) {
    return (
      <div className="auth-gate">
        <div className="auth-card"><p>Signing in…</p></div>
      </div>
    );
  }

  if (authenticated) return <>{children}</>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const message = await login(username.trim(), password);
    setBusy(false);
    if (message) {
      setError(message);
      setPassword('');
    }
  };

  return (
    <div className="auth-gate">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-logo">
          <span className="auth-logo-icon">AE</span>
          <h1>Admin Panel</h1>
          <p>Artsakh Epigraphy Atlas</p>
        </div>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <div className="auth-field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
            autoComplete="username"
            disabled={busy}
          />
        </div>

        <div className="auth-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={busy}
          />
        </div>

        <button type="submit" className="auth-submit" disabled={busy || !username || !password}>
          {busy ? 'Signing in…' : 'Sign In'}
        </button>
        <p className="auth-note">Your atlas account. Editing requires a staff account.</p>
      </form>
    </div>
  );
}
