import { Plus, SearchX } from "lucide-react";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import PaginationComponent from "../../Components/Common/PaginationComponent";
import { deleteOffer, getOffersByCompany } from "../../Services/OfferServices";
import useCompanyStore from "../AuthPages/Companystore";
import { useMessage } from "../../context/MessageContext";
import OfferCompanyLoading from "../../Components/Common/OfferCompanyLoading";
import OfferCompanyCard from "../../Components/Common/OfferCompanyCard";
import ConfirmationDialog from "../../Components/Common/ConfirmationDialog";
import { getErrorMessage } from "../../utils/errorMessage";

export default function ListCompanyPage() {
  const companyId = useCompanyStore((state) => state.company.id);
  const { showMessage } = useMessage();
  const queryClient = useQueryClient();
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [pendingDeletion, setPendingDeletion] = useState<{ id: string; title: string }>();
  const [deleting, setDeleting] = useState(false);
  const listings = useQuery({
    queryKey: ["company-job-listings", companyId, pageNumber],
    queryFn: async () => (await getOffersByCompany(companyId, { page: pageNumber, size: 7 })).data,
    enabled: Boolean(companyId),
  });
  const page = listings.data;
  const offers = page?.content ?? [];

  async function handleDelete() {
    if (!pendingDeletion || deleting) return;
    setPendingDeletion(undefined);
    setDeleting(true);
    try {
      await deleteOffer(pendingDeletion.id);
      if (pageNumber > 0 && offers.length === 1) setPageNumber(pageNumber - 1);
      void queryClient.invalidateQueries({ queryKey: ["company-job-listings", companyId] });
      void queryClient.invalidateQueries({ queryKey: ["hiring-overview", companyId] });
      showMessage("success", "Job listing deleted.", "Delete job");
    } catch (error) {
      showMessage("error", getErrorMessage(error, "Failed to delete the job. Please try again."), "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hp-line)] pb-5">
        <div className="border-l-[3px] border-global pl-4 sm:pl-6">
          <h1 className="hp-heading text-3xl sm:text-5xl">Job listings</h1>
          <p className="mt-2 text-sm text-[var(--hp-muted)]">Manage your published roles and track applications.</p>
        </div>
        <Link to="/company/offer/create" className="hp-primary"><Plus aria-hidden="true" className="size-4" /> Post a job</Link>
      </header>
      <section className="hp-panel divide-y divide-[var(--hp-line)]" aria-label="Your job listings" aria-busy={listings.isPending && Boolean(companyId)}>
        <div className="flex items-center justify-between gap-3 bg-[var(--hp-canvas)] px-4 py-3 sm:px-5">
          <h2 className="text-sm font-semibold">Published roles</h2>
          {page && <p role="status" className="text-sm tabular-nums text-[var(--hp-muted)]">{page.totalItems} {page.totalItems === 1 ? "listing" : "listings"}</p>}
        </div>
        {!companyId ? (
          <p className="p-6 text-center text-sm text-[var(--hp-muted)]">Your company profile is required to view its job listings.</p>
        ) : listings.isPending ? (
          <div role="status" className="divide-y divide-[var(--hp-line)]">
            <span className="sr-only">Loading company job listings</span>
            {Array.from({ length: 4 }, (_, index) => <OfferCompanyLoading key={index} />)}
          </div>
        ) : listings.isError ? (
          <div role="alert" className="p-9 text-center">
            <p className="font-semibold">We couldn’t load your job listings.</p>
            <button type="button" onClick={() => void listings.refetch()} disabled={listings.isFetching} className="hp-secondary mt-4">Try again</button>
          </div>
        ) : offers.length ? (
          offers.map((offer, index) => (
            <OfferCompanyCard key={offer.offerId} offer={offer} idx={index} handleDelete={(event) => {
              event.stopPropagation();
              setOpenMenuIndex(null);
              if (!deleting) setPendingDeletion({ id: offer.offerId, title: offer.offerTitle });
            }} setOpenMenuIndex={setOpenMenuIndex} openMenuIndex={openMenuIndex} />
          ))
        ) : (
          <div className="px-4 py-10 text-center">
            <SearchX aria-hidden="true" className="mx-auto mb-3 size-6 text-[var(--hp-accent-ink)]" />
            <h2 className="hp-heading text-xl">No job listings</h2>
            {pageNumber > 0 ? (
              <button type="button" onClick={() => setPageNumber(0)} className="hp-secondary mt-4">Return to first page</button>
            ) : (
              <Link to="/company/offer/create" className="hp-primary mt-4">Post a job</Link>
            )}
          </div>
        )}
      </section>
      {page && offers.length > 0 && (
        <div className="mt-5 flex justify-center">
          <PaginationComponent page={page} onSearch={({ page: nextPage }: { page: number }) => {
            setOpenMenuIndex(null);
            setPageNumber(nextPage);
          }} />
        </div>
      )}
      {pendingDeletion && (
        <ConfirmationDialog title="Delete this job listing?" message={`${pendingDeletion.title} will be removed from your listings.`} onCancel={() => setPendingDeletion(undefined)} onConfirm={() => void handleDelete()} />
      )}
    </div>
  );
}
