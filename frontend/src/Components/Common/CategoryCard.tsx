import type { ElementType } from "react";
import { formatLabel } from "../../utils/formatOfferLabel";

export function CategoryCard({ category, Icon }: { category: string; Icon: ElementType }) {
  return (
    <div className="hp-panel flex h-full min-w-0 items-center gap-3 p-3 sm:p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[var(--hp-accent-wash)] text-[var(--hp-accent-ink)]"><Icon aria-hidden="true" className="size-4" /></span>
      <h3 className="min-w-0 break-words text-sm font-semibold">{formatLabel(category)}</h3>
    </div>
  );
}
