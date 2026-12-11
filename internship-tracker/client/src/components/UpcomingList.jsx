function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function UpcomingList({ upcomingApplications = [] }) {
  return (
    <section className="panel" aria-label="Upcoming deadlines">
      <h2>Due in the next 7 days</h2>
      {upcomingApplications.length === 0 ? (
        <p className="muted">No upcoming deadlines.</p>
      ) : (
        <ul className="upcoming-list">
          {upcomingApplications.map((app, index) => (
            <li key={`${app.company}-${app.role}-${index}`}>
              <span className="upcoming-main">
                <strong>{app.company}</strong> — {app.role}
              </span>
              <span className="upcoming-deadline">{formatDate(app.deadline)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
