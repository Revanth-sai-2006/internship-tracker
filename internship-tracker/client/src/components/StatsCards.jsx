import { STATUSES } from "../constants/statuses.js";

export default function StatsCards({ statusCounts = {} }) {
  return (
    <section className="cards-grid" aria-label="Applications by status">
      {STATUSES.map((status) => (
        <div key={status} className="stat-card">
          <span className="stat-count">{statusCounts[status] || 0}</span>
          <span className="stat-label">{status}</span>
        </div>
      ))}
    </section>
  );
}
