import { Link } from "react-router-dom";

export default function EmptyState({ message = "No applications yet." }) {
  return (
    <div className="state-panel empty-panel">
      <p className="empty-title">{message}</p>
      <Link to="/applications/new" className="btn btn-primary">
        Add application
      </Link>
    </div>
  );
}
