interface Props {
  done: number;
  total: number;
}

export function ProgressBar({ done, total }: Props) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="mb-5">
      <div className="flex justify-between text-sm text-text-muted mb-2">
        <span>{pct}% Completed</span>
        <span>
          {done} / {total} tasks
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-surface-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, var(--accent), #22c55e)",
          }}
        />
      </div>
    </div>
  );
}
