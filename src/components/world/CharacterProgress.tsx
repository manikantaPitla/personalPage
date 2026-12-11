/** Small progress pill while the 3D character downloads. */
export default function CharacterProgress({ progress }: { progress: number }) {
  const percent = Math.round(progress * 100);
  return (
    <div
      role="status"
      className="glass absolute bottom-14 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full px-4 py-2 text-xs text-text-muted pointer-events-none"
    >
      <span>Loading character</span>
      <span aria-hidden className="h-1 w-20 overflow-hidden rounded-full bg-border-custom">
        <span
          className="block h-full rounded-full bg-accent transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </span>
      <span className="font-mono tabular-nums">{percent}%</span>
    </div>
  );
}
