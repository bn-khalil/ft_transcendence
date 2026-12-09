import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Building2, Search } from 'lucide-react';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import { getAllCompanies } from '../../network/lib/company';

export default function CompaniesPage() {
  const [params, setParams] = useSearchParams();
  const activeName = params.get('name') ?? '';
  const requestedPage = Number(params.get('page'));
  const pageNumber = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 0;
  const companies = useQuery({
    queryKey: ['directory-companies', activeName, pageNumber],
    queryFn: async () => (await getAllCompanies({ page: pageNumber, size: 10, name: activeName })).data,
  });
  const page = companies.data;

  function changeSearch(name, nextPage = 0) {
    const next = new URLSearchParams();
    if (name) next.set('name', name);
    if (nextPage) next.set('page', String(nextPage));
    setParams(next);
  }

  function handleSearch(event) {
    event.preventDefault();
    const name = event.currentTarget.elements.companyName.value.trim();
    if (name === activeName && pageNumber === 0) void companies.refetch();
    else changeSearch(name);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
      <header className="mb-6 grid items-end gap-5 border-b border-[var(--hp-line)] pb-5 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,0.72fr)]">
        <div className="min-w-0">
          <h1 className="hp-heading text-3xl sm:text-5xl">Browse companies</h1>
          <p className="mt-2 text-sm text-[var(--hp-muted)]">Explore employer profiles and follow companies you’re interested in.</p>
        </div>
        <form role="search" aria-label="Companies" onSubmit={handleSearch} className="flex min-w-0 flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--hp-muted)]" />
            <input type="search" name="companyName" key={activeName} defaultValue={activeName} aria-label="Company name" placeholder="Search by company name" className="hp-input w-full !pl-10" />
          </div>
          <button type="submit" disabled={companies.isPending} className="hp-primary">Search</button>
        </form>
      </header>

      {companies.isPending && <div role="status" className="hp-panel space-y-4 p-5">
        <span className="sr-only">Loading companies</span>
        {[0, 1, 2].map((row) => <div key={row} aria-hidden="true" className="hp-skeleton h-14" />)}
      </div>}
      {companies.isError && <div role="alert" className="hp-panel flex flex-wrap items-center justify-between gap-4 p-5">
        <p>Could not load companies.</p>
        <button type="button" onClick={() => void companies.refetch()} className="hp-secondary">Try again</button>
      </div>}
      {companies.isSuccess && (
        page.content.length === 0 ? (
          <div role="status" className="hp-panel p-6">
            <h2 className="hp-heading text-lg">{activeName ? 'No matching companies' : 'No companies yet'}</h2>
            {(activeName || pageNumber > 0) && <button type="button" className="hp-secondary mt-3"
              onClick={() => changeSearch(pageNumber ? activeName : '')}>{pageNumber ? 'Return to first page' : 'Clear search'}</button>}
          </div>
        ) : (
          <>
            <section className="hp-panel overflow-hidden" aria-label="Company results">
              <p role="status" className="border-b border-[var(--hp-line)] px-4 py-3 text-sm text-[var(--hp-muted)] sm:px-6">
                {page.totalItems} {page.totalItems === 1 ? 'company' : 'companies'}
              </p>
              <ul className="divide-y divide-[var(--hp-line)]">
                {page.content.map((company) => (
                  <li key={company.id}>
                    <Link to={`/companies/${company.id}`} className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 px-4 py-5 hover:bg-[var(--hp-canvas)] sm:gap-5 sm:px-6">
                      <div className="flex size-12 items-center justify-center overflow-hidden rounded-lg border border-[var(--hp-line)] bg-[var(--hp-accent-wash)] text-[var(--hp-accent-ink)] sm:size-15">
                        {company.logoUrl ? <img src={company.logoUrl} alt="" className="size-full object-cover" loading="lazy" /> : <Building2 size={21} aria-hidden="true" />}
                      </div>
                      <div className="min-w-0">
                        <h2 className="hp-heading break-words text-lg group-hover:underline">{company.name}</h2>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--hp-muted)]">
                          {company.industry && <span>{company.industry}</span>}
                          {company.employees && <span>{company.employees} employees</span>}
                        </div>
                        {company.description && <p className="mt-2 max-w-2xl line-clamp-2 text-sm text-[var(--hp-muted)]">{company.description}</p>}
                      </div>
                      <ArrowUpRight size={18} aria-hidden="true" className="mt-1 text-[var(--hp-accent-ink)]" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <div className="mt-8 flex justify-center">
              <PaginationComponent page={page} onSearch={({ page }) => changeSearch(activeName, page)} />
            </div>
          </>
        )
      )}
    </div>
  );
}
