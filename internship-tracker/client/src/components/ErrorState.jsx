export default function ErrorState({ message, onRetry }) {
  return (
    <div className="state-panel error-panel" role="alert">
      <p className="error-title">Something went wrong</p>
      <p className="error-message">{message || "Couldn't load this page."}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
