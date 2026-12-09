export default function PageLoading() {
  return (
    <div role="status" aria-label="Loading page" className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-8">
      <span className="hp-skeleton block h-8 w-48 max-w-full" />
      <span className="hp-skeleton block h-28 w-full" />
      <span className="hp-skeleton block h-12 w-2/3" />
    </div>
  );
}
