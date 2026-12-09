import { ArrowUpRight, Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { CompanySectionProp } from "../../Services/Types";

export default function CompanySection({ company }: CompanySectionProp) {
  if (!company?.id || !company.name) return null;
  const photos = company.photoUrls?.filter(Boolean) ?? [];

  return (
    <section id="job-company" tabIndex={-1} className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 sm:px-8" aria-labelledby="job-company-heading">
      <div className="hp-panel grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start sm:p-6">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md border border-[var(--hp-line)] bg-[var(--hp-canvas)] text-[var(--hp-accent-ink)]">
              {company.logoUrl ? <img alt="" src={company.logoUrl} loading="lazy" className="size-full object-cover" /> : <Building2 aria-hidden="true" className="size-5" />}
            </span>
            <div className="min-w-0">
              <h2 id="job-company-heading" className="hp-heading break-words text-xl">{company.name}</h2>
              {company.industry && <p className="mt-1 text-sm text-[var(--hp-muted)]">{company.industry}</p>}
            </div>
          </div>
          {(company.description || company.bio) && <p className="mt-4 max-w-prose break-words whitespace-pre-wrap leading-7 text-[var(--hp-muted)]">{company.description || company.bio}</p>}
          <Link to={`/companies/${company.id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">
            View company profile <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        {!!photos.length && (
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, index) => <img key={`${photo}-${index}`} src={photo} alt={`${company.name} workplace ${index + 1}`} loading="lazy" className="h-20 w-24 rounded-md object-cover sm:h-24 sm:w-32 lg:w-24 lg:h-20" />)}
          </div>
        )}
      </div>
    </section>
  );
}
