import { NavLink } from 'react-router-dom';
import { entityConfigs, entityGroups } from '../config/entities';
import './AdminSidebar.css';

export function AdminSidebar() {
  return (
    <nav className="admin-sidebar">
      <NavLink to="/admin" end className="sidebar-dashboard-link">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
        Dashboard
      </NavLink>

      {entityGroups.map((group) => {
        const groupEntities = entityConfigs.filter((c) => c.group === group.key);
        if (groupEntities.length === 0) return null;

        return (
          <div key={group.key} className="sidebar-group">
            <div className="sidebar-group-label">{group.label}</div>
            {groupEntities.map((entity) => (
              <NavLink
                key={entity.slug}
                to={`/admin/${entity.slug}`}
                className={({ isActive }) =>
                  `sidebar-item ${isActive ? 'active' : ''}`
                }
              >
                <span className="sidebar-item-label">{entity.labelPlural}</span>
              </NavLink>
            ))}
          </div>
        );
      })}
    </nav>
  );
}
