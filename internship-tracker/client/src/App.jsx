import { useEffect, useState } from "react";
import api from "./api/client.js";

// Starter screen: confirms the frontend can talk to the API.
// Pages (Dashboard, Applications list, Add/Edit form) get built next with Code0.
export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    api.get("/health")
      .then((res) => setStatus(`API ok, database ${res.data.db}`))
      .catch((err) => setStatus(err.message));
  }, []);

  return (
    <main className="container">
      <h1>Internship Tracker</h1>
      <p>Status: {status}</p>
    </main>
  );
}
