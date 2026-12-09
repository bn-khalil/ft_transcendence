export default function OfferCompanyLoading() {
  return (
    <div aria-hidden="true" className="flex min-w-0 items-center justify-between gap-4 p-5 motion-safe:animate-pulse">
      <div className="grid min-w-0 flex-1 gap-2.5">
        <span className="h-4 w-2/5 rounded bg-[var(--hp-line)]" />
        <span className="h-3 w-3/5 rounded bg-[var(--hp-line)]" />
      </div>
      <span className="size-9 shrink-0 rounded-md bg-[var(--hp-line)]" />
    </div>
  );
}
