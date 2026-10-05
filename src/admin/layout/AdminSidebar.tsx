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

      {/* personal keys for editing inscriptions through Claude (the editors' MCP server) */}
      <NavLink to="/admin/ai-editing" className={({ isActive }) => `sidebar-dashboard-link ${isActive ? 'active' : ''}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
        AI editing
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
