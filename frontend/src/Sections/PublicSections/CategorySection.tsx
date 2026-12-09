import { categoryItems } from "../../constants/Filters";

interface CategorySectionProps {
  selected: string | null;
  onSelect: (category: string | null) => void;
}

const categoryButton = "inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--hp-line)] bg-[var(--hp-surface)] px-3 py-2 text-sm font-semibold text-[var(--hp-muted)] capitalize transition hover:border-[var(--hp-accent-ink)] hover:text-[var(--hp-ink)] aria-pressed:border-[var(--hp-accent-ink)] aria-pressed:bg-[var(--hp-accent-wash)] aria-pressed:text-[var(--hp-accent-ink)]";

function categoryLabel(name: string) {
  return name.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function CategorySection({ selected, onSelect }: CategorySectionProps) {
  return (
    <>
      <div className="max-w-xs sm:hidden">
        <label htmlFor="opening-category" className="mb-1 block text-sm font-semibold">Job category</label>
        <select
          id="opening-category"
          value={selected ?? ""}
          onChange={(event) => onSelect(event.currentTarget.value || null)}
          className="hp-input min-h-11 w-full"
        >
          <option value="">All roles</option>
          {categoryItems.map(({ name }) => <option key={name} value={name}>{categoryLabel(name)}</option>)}
        </select>
      </div>
      <div role="group" aria-label="Filter openings by category" className="hidden flex-wrap gap-2 sm:flex">
        <button type="button" aria-pressed={selected === null} onClick={() => onSelect(null)} className={categoryButton}>
          All roles
        </button>
        {categoryItems.map(({ name, icon: Icon }) => (
          <button key={name} type="button" aria-pressed={selected === name} onClick={() => onSelect(name)} className={categoryButton}>
            <Icon size={15} aria-hidden="true" />
            {categoryLabel(name)}
          </button>
        ))}
      </div>
    </>
  );
}
