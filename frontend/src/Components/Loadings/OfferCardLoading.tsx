export default function OfferCardLoading() {
  return (
    <div aria-hidden="true" className="flex items-start gap-4 px-4 py-5 motion-safe:animate-pulse sm:px-5">
      <div className="size-11 shrink-0 rounded-md bg-[var(--hp-line)]" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/5 rounded bg-[var(--hp-line)]" />
        <div className="h-3 w-2/5 rounded bg-[var(--hp-line)]" />
        <div className="h-3 w-1/3 rounded bg-[var(--hp-line)]" />
      </div>
    </div>
  );
}
