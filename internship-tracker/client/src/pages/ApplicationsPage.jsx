import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import { STATUS_FILTER_OPTIONS } from "../constants/statuses.js";
import Spinner from "../components/Spinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import StatusSelect from "../components/StatusSelect.jsx";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function formatStipend(value) {
  if (value === null || value === undefined || value === "") return "—";
  return `$${Number(value).toLocaleString()}`;
}

// Applications list: GET /applications with status / search / sort params.
// Search is debounced 300 ms before it triggers a refetch. Status changes
// go through PATCH /:id/status; deletes confirm then call DELETE.
export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sortByDeadline, setSortByDeadline] = useState(false);
  const [busyId, setBusyId] = useState(null); // row currently mutating

  // Debounce the search box by 300 ms.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      if (sortByDeadline) params.sort = "deadline";
      const res = await api.get("/applications", { params });
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, sortByDeadline]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleStatusChange(id, status) {
    setBusyId(id);
    setError(null);
    try {
      const res = await api.patch(`/applications/${id}/status`, { status });
      setApplications((prev) => prev.map((app) => (app._id === id ? res.data : app)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(app) {
    if (!window.confirm(`Delete the application for ${app.role} at ${app.company}?`)) return;
    setBusyId(app._id);
    setError(null);
    try {
      await api.delete(`/applications/${app._id}`);
      setApplications((prev) => prev.filter((item) => item._id !== app._id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function resetFilters() {
    setStatusFilter("");
    setSearchInput("");
    setSearch("");
    setSortByDeadline(false);
  }

  if (loading) return <Spinner />;

  return (
    <>
      <div className="page-header">
        <h1>Applications</h1>
        <Link to="/applications/new" className="btn btn-primary">
          Add application
        </Link>
      </div>

      <div className="filters">
        <div className="field">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="search">Search company or role</label>
          <input
            id="search"
            type="search"
            placeholder="e.g. Google, frontend…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="sort">Sort</label>
          <select
            id="sort"
            value={sortByDeadline ? "deadline" : "newest"}
            onChange={(e) => setSortByDeadline(e.target.value === "deadline")}
          >
            <option value="newest">Newest first</option>
            <option value="deadline">Deadline (soonest)</option>
          </select>
        </div>
        <button type="button" className="btn" onClick={resetFilters}>
          Reset
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {!error && applications.length === 0 ? (
        <EmptyState message="No applications found. Try clearing the filters or add a new one." />
      ) : (
        !error && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Location</th>
                  <th>Stipend</th>
                  <th>Applied</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td data-label="Company">{app.company}</td>
                    <td data-label="Role">{app.role}</td>
                    <td data-label="Location">{app.location || "—"}</td>
                    <td data-label="Stipend">{formatStipend(app.stipend)}</td>
                    <td data-label="Applied">{formatDate(app.appliedDate)}</td>
                    <td data-label="Deadline">{formatDate(app.deadline)}</td>
                    <td data-label="Status">
                      <StatusSelect
                        value={app.status}
                        disabled={busyId === app._id}
                        ariaLabel={`Status for ${app.company}`}
                        onChange={(status) => handleStatusChange(app._id, status)}
                      />
                    </td>
                    <td data-label="Actions">
                      <div className="row-actions">
                        <Link
                          to={`/applications/${app._id}/edit`}
                          className="btn btn-sm"
                          aria-label={`Edit ${app.company}`}
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          disabled={busyId === app._id}
                          onClick={() => handleDelete(app)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </>
  );
}
