export function ProgressBar({ value = 0 }) {
  return (
    <div className="progress-bar" aria-label="Campaign progress">
      <div className="progress-bar__fill" style={{ width: `${value}%` }} />
    </div>
  );
}

