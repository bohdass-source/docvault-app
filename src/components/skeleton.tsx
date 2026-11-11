/** Loading placeholder shaped like a list of document rows. */
export function RowsSkeleton({ label, rows = 3 }: { label: string; rows?: number }) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label={label}>
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="h-20 rounded-2xl border border-line bg-surface motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}

/** Loading placeholder shaped like a form card. */
export function CardSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="h-64 rounded-2xl border border-line bg-surface motion-safe:animate-pulse"
    />
  );
}
