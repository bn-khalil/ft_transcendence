import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, BriefcaseBusiness, Inbox, Search, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getApplicationsByCompany } from '../../Services/ApplicationServices';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import useCompanyStore from '../AuthPages/Companystore';
import ApplicationCard from '../../Components/Common/ApplicationCard';
import { applicationStages } from '../../utils/applicationPresentation';
import { countLabel, readHiringApplications, readHiringOffers } from '../CompanyPages/hiringOverviewData';

const pageSize = 7;

function ApplicantSearch({ term, onSearch }: { term: string; onSearch: (term: string) => void }) {
  const [input, setInput] = useState(term);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(input.trim());
  }

  return (
    <form className="flex w-full min-w-0 gap-2 sm:max-w-md" role="search" onSubmit={submit} aria-label="Applications">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search by candidate or role</span>
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--hp-muted)]" />
        <input
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Candidate name or role"
          className="hp-input w-full !pl-9"
        />
      </label>
      <button type="submit" className="hp-secondary">Search</button>
    </form>
  );
}

export default function CompanyApplicationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const companyId = useCompanyStore((state) => state.company.id);
  const selectedStage = applicationStages.find(({ value }) => value === searchParams.get('stage'));
  const searchTerm = searchParams.get('search')?.trim() ?? '';
  const offerId = searchParams.get('offer') ?? '';
  const pageNumber = Number(searchParams.get('page'));
  const page = Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 0;
  const unfiltered = useQuery({
    queryKey: ['company-applications', companyId, page, searchTerm, selectedStage?.value],
    enabled: Boolean(companyId && !offerId),
    queryFn: async () => (await getApplicationsByCompany(companyId, {
      page,
      size: pageSize,
      search: searchTerm,
    }, selectedStage?.value)).data,
  });
  const scoped = useQuery({
    queryKey: ['hiring-overview', companyId, 'applications'],
    enabled: Boolean(companyId && offerId),
    queryFn: () => readHiringApplications(companyId),
  });
  const offersQuery = useQuery({
    queryKey: ['hiring-overview', companyId, 'offers'],
    enabled: Boolean(companyId && offerId),
    queryFn: () => readHiringOffers(companyId),
  });
  const role = offersQuery.data?.find((offer) => offer.offerId === offerId);
  const normalizedTerm = searchTerm.toLowerCase();
  const scopedRows = scoped.data?.filter((application) => (
    application.offerId === offerId &&
    (!selectedStage || application.status === selectedStage.value) &&
    (!normalizedTerm ||
      (application.fullName ?? application.username ?? '').toLowerCase().includes(normalizedTerm) ||
      application.offerTitle.toLowerCase().includes(normalizedTerm))
  ));
  const totalPages = Math.ceil((scopedRows?.length ?? 0) / pageSize);
  const scopedPage = scopedRows && {
    content: scopedRows.slice(page * pageSize, (page + 1) * pageSize),
    totalItems: scopedRows.length,
    currentPage: page,
    totalPages,
    pageSize,
    hasNext: page + 1 < totalPages,
    hasPrevious: page > 0,
  };
  const data = offerId ? scopedPage : unfiltered.data;
  const activeQuery = offerId ? scoped : unfiltered;
  const hasFilters = Boolean(searchTerm || selectedStage || offerId);
  const backTo = '/applications' + (searchParams.size ? `?${searchParams}` : '');

  function updateFilters(changes: Record<string, string>) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('page');
      Object.entries(changes).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      return next;
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hp-line)] pb-5">
        <div>
          <h1 className="hp-heading text-3xl sm:text-5xl">Applications</h1>
          <p className="mt-2 text-sm text-[var(--hp-muted)]">Review candidates and move them through your hiring pipeline.</p>
        </div>
        <Link to="/company/dashboard" className="hp-secondary">Hiring overview <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </header>

      <section className="hp-panel" aria-label="Applicant list" aria-busy={activeQuery.isPending && Boolean(companyId)}>
        <div className="space-y-3 border-b border-[var(--hp-line)] px-4 py-4 sm:px-5">
          {offerId && (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-md bg-[var(--hp-accent-wash)] px-3 py-2 text-sm">
              <p className="flex min-w-0 items-center gap-2 font-semibold text-[var(--hp-accent-ink)]">
                <BriefcaseBusiness size={16} className="shrink-0" aria-hidden="true" />
                <span className="break-words">{role?.offerTitle ?? 'Filtered to one job listing'}</span>
              </p>
              <button type="button" className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 font-semibold text-[var(--hp-accent-ink)] hover:underline"
                onClick={() => updateFilters({ offer: '' })}>
                <X size={15} aria-hidden="true" /> Clear job filter
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ApplicantSearch key={searchTerm} term={searchTerm} onSearch={(term) => updateFilters({ search: term })} />
            {data && <p role="status" className="text-sm text-[var(--hp-muted)]">{countLabel(data.totalItems, 'application')}</p>}
          </div>
        </div>
        <div role="group" aria-label="Filter by hiring stage" className="flex flex-wrap gap-x-3 border-b border-[var(--hp-line)] px-3 sm:gap-x-4 sm:px-5">
          {[{ value: '', label: 'All stages' }, ...applicationStages].map(({ value, label }) => {
            const active = (selectedStage?.value ?? '') === value;
            return (
              <button type="button" key={value} aria-pressed={active} onClick={() => updateFilters({ stage: value })}
                className={`min-h-11 cursor-pointer border-b-2 px-1 py-2 text-sm font-semibold transition-colors ${active ? 'border-global text-[var(--hp-accent-ink)]' : 'border-transparent text-[var(--hp-muted)] hover:text-[var(--hp-ink)]'}`}>
                {value === 'INIT_REVIEW' ? 'New' : label}
              </button>
            );
          })}
        </div>
        {activeQuery.isPending && (
          <div role="status" className="space-y-4 p-5">
            <span className="sr-only">Loading applications</span>
            {[0, 1, 2].map((row) => <div key={row} aria-hidden="true" className="hp-skeleton h-12" />)}
          </div>
        )}
        {activeQuery.isError && !data && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 p-5">
            <p>Could not load applications.</p>
            <button type="button" onClick={() => void activeQuery.refetch()} disabled={activeQuery.isFetching} className="hp-secondary">Try again</button>
          </div>
        )}
        {!!data?.content.length && <ApplicationCard applications={data.content} backTo={backTo} />}
        {data?.content.length === 0 && (
          <div className="px-5 py-10 text-center">
            <Inbox className="mx-auto mb-3 text-[var(--hp-accent-ink)]" size={25} aria-hidden="true" />
            <h2 className="hp-heading text-lg">{hasFilters ? 'No matching applications' : 'No applications yet'}</h2>
            <p className="mt-2 text-sm text-[var(--hp-muted)]">
              {page > 0 ? 'Return to the first page of results.' : hasFilters ? 'Try another search or adjust the filters.' : 'Applications will appear here when candidates apply to your job listings.'}
            </p>
            {page > 0 ? (
              <button type="button" onClick={() => updateFilters({})} className="hp-secondary mt-4">Return to first page</button>
            ) : hasFilters ? (
              <button type="button" onClick={() => updateFilters({ search: '', stage: '', offer: '' })} className="hp-secondary mt-4">Clear filters</button>
            ) : (
              <Link to="/company/offers" className="hp-secondary mt-4">View job listings</Link>
            )}
          </div>
        )}
      </section>
      {!!data?.content.length && (
        <nav aria-label="Application pages" className="flex justify-center">
          <PaginationComponent page={data} onSearch={({ page: nextPage }: { page: number }) => updateFilters({ page: nextPage > 0 ? String(nextPage) : '' })} />
        </nav>
      )}
    </div>
  );
}
