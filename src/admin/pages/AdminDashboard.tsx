import { Link } from 'react-router-dom';
import { entityConfigs, entityGroups } from '../config/entities';
import { useAdminList } from '../hooks/useAdminList';
import './AdminDashboard.css';

function EntityCard({ slug, labelPlural, apiEndpoint }: {
  slug: string; label: string; labelPlural: string; apiEndpoint: string;
}) {
  const { data } = useAdminList(slug, apiEndpoint, { page_size: 1 });
  return (
    <Link to={`/admin/${slug}`} className="dashboard-card">
      <div className="dashboard-card-count">{data?.count ?? '...'}</div>
      <div className="dashboard-card-label">{labelPlural}</div>
    </Link>
  );
}

export default function AdminDashboard() {
  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Artsakh Epigraphy Atlas &mdash; Data Management</p>
      </div>

      {entityGroups.map((group) => {
        const groupEntities = entityConfigs.filter((c) => c.group === group.key);
        if (groupEntities.length === 0) return null;
        return (
          <div key={group.key} className="dashboard-group">
            <h2 className="dashboard-group-title">{group.label}</h2>
            <div className="dashboard-grid">
              {groupEntities.map((entity) => (
                <EntityCard
                  key={entity.slug}
                  slug={entity.slug}
                  label={entity.label}
                  labelPlural={entity.labelPlural}
                  apiEndpoint={entity.apiEndpoint}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
