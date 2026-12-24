export default function LoadingSpinner({ message = "Loading...", small = false }) {
  if (small) {
    return <span className="spinner spinner-sm" aria-label={message} />;
  }

  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className="spinner" />
      {message && <span>{message}</span>}
    </div>
  );
}
