export const Loader = () => <div className="loader" role="status">Loading…</div>;

export const EmptyState = ({ text, children }) => (
  <div className="empty">
    <p>{text}</p>
    {children}
  </div>
);

export const ErrorBox = ({ message, onRetry }) => (
  <div className="alert error" role="alert">
    <span>{message}</span>
    {onRetry && <button className="btn small" onClick={onRetry}>Try again</button>}
  </div>
);

const LABELS = {
  open: 'Open', in_progress: 'In progress', completed: 'Completed',
  active: 'Active', on_hold: 'On hold',
  low: 'Low', medium: 'Medium', high: 'High',
};
export const Badge = ({ value }) => <span className={`badge b-${value}`}>{LABELS[value] || value}</span>;

export function Pagination({ page, total, limit, onChange }) {
  const pages = Math.ceil(total / limit) || 1;
  if (pages <= 1) return null;
  return (
    <div className="pagination">
      <button className="btn small" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button className="btn small" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}

export const Field = ({ label, error, children }) => (
  <label className="field">
    <span>{label}</span>
    {children}
    {error && <small className="err">{error}</small>}
  </label>
);

export const formatDate = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString() : '—');
export const isOverdue = (t) => t.due_date && t.status !== 'completed' && t.due_date < new Date().toISOString().slice(0, 10);
