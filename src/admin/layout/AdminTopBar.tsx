import { Link } from 'react-router-dom';
import { useAdminAuth } from '../hooks/useAdminAuth';
import './AdminTopBar.css';

export function AdminTopBar() {
  const { logout } = useAdminAuth();

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-left">
        <Link to="/admin" className="admin-brand">
          <span className="admin-brand-icon">AE</span>
          <span className="admin-brand-text">Admin</span>
        </Link>
      </div>
      <div className="admin-topbar-right">
        <Link to="/" className="admin-back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to site
        </Link>
        <button className="admin-logout-btn" onClick={logout}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          Logout
        </button>
      </div>
    </header>
  );
}
