/** Shown while the island is being built. */
export default function LoadingScreen() {
  return (
    <div
      role="status"
      className="absolute inset-0 grid place-items-center pointer-events-none"
      aria-label="Building the island"
    >
      <div className="glass flex items-center gap-3 rounded-full px-5 py-3 text-sm text-text-muted">
        <span
          aria-hidden
          className="h-4 w-4 rounded-full border-2 border-border-custom border-t-accent animate-spin motion-reduce:animate-none"
        />
        Building the island…
      </div>
    </div>
  );
}
