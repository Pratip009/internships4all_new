export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="h-[190px] animate-pulse bg-sky-soft" />
      <div className="mx-auto grid max-w-[1200px] gap-[18px] px-5 py-9 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-44 animate-pulse rounded-panel bg-paper-sunk" style={{ animationDelay: `${i * 100}ms` }} />
        ))}
      </div>
    </div>
  );
}
