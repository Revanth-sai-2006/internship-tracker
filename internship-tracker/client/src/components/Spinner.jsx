export default function Spinner() {
  return (
    <div className="state-panel" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>Loading…</p>
    </div>
  );
}
