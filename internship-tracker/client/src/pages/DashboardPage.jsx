import { useCallback, useEffect, useState } from "react";
import api from "../api/client.js";
import Spinner from "../components/Spinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import StatsCards from "../components/StatsCards.jsx";
import UpcomingList from "../components/UpcomingList.jsx";

// Dashboard: counts per status + applications due in the next 7 days.
// Data: one GET /applications/stats call on mount (and on Retry).
export default function DashboardPage() {
  const [stats, setStats] = useState({ statusCounts: {}, upcomingApplications: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/applications/stats");
      setStats({
        statusCounts: res.data.statusCounts || {},
        upcomingApplications: res.data.upcomingApplications || [],
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>
      <StatsCards statusCounts={stats.statusCounts} />
      <UpcomingList upcomingApplications={stats.upcomingApplications} />
    </>
  );
}
