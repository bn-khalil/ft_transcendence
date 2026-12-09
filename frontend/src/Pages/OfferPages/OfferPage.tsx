import { useState } from "react";
import { ArrowRight, CheckCircle2, OctagonX } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useUserStore from "../AuthPages/userStore";
import { getOffer, offersList } from "../../Services/OfferServices";
import { getCompanyById } from "../../Services/CompanyService";
import { getApply } from "../../Services/ApplicationServices";
import type { CompanyData, OfferDto } from "../../Services/Types";
import ApplaySection from "../../Sections/OfferSections/ApplaySection";
import CompanySection from "../../Sections/OfferSections/CompanySection";
import DetailsOfferSection from "../../Sections/OfferSections/DetailsOfferSection";
import HeroApply from "../../Sections/OfferSections/HeroApply";
import SimilarJobsSection from "../../Sections/OfferSections/SimilarJobSection";
import { isJobOfferId, jobSearchReturn } from "../../utils/jobReturn";

function VisitorOffer({ id, listing, backToJobs }: { id: string; listing?: OfferDto; backToJobs: string }) {
  const [now] = useState(() => Date.now());
  const target = `/job/${id}?${new URLSearchParams({ from: backToJobs })}`;
  const login = `/accounts/login?${new URLSearchParams({ returnTo: target })}`;
  const closed = Boolean(listing?.offerEndsAt && new Date(listing.offerEndsAt).getTime() < now);
  const action = closed ? <ClosedStatus /> : (
    <Link to={login} className="hp-primary min-h-11 w-full gap-2 sm:px-5">
      {listing ? "Sign in to apply" : "Sign in to view"} <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );

  return (
    <>
      <HeroApply
        title={listing?.offerTitle ?? "View this job"}
        city={listing?.offerCityName}
        jobType={listing?.offerJobType}
        companyName={listing?.companyName}
        companyLogo={listing?.companyLogo}
        backToJobs={backToJobs}
        publicPath={`/offer/${id}`}
        action={listing ? undefined : action}
      />
      {listing ? (
        <DetailsOfferSection action={action} offer={{
          offerBio: listing.offerBio,
          jobType: listing.offerJobType,
          offerEndsAt: listing.offerEndsAt,
          offerCategories: listing.offerCategories,
        }} />
      ) : (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
          <p className="hp-panel max-w-xl px-5 py-5 leading-7 text-[var(--hp-muted)]">
            Sign in to see the job details and send an application.
          </p>
        </div>
      )}
    </>
  );
}

function ClosedStatus() {
  return (
    <span className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-rose-50 px-3 text-sm font-semibold text-rose-800">
      <OctagonX aria-hidden="true" className="size-4" /> Applications closed
    </span>
  );
}

function CandidateOffer({ id, listing, backToJobs }: { id: string; listing?: OfferDto; backToJobs: string }) {
  const user = useUserStore((state) => state.user);
  const canApply = user.role === "USER" && Boolean(user.id);
  const [open, setOpen] = useState(false);
  const client = useQueryClient();
  const job = useQuery({
    queryKey: ["offer", id, user.id],
    queryFn: async () => (await getOffer(id)).data,
  });
  const offer = job.data;
  const company = useQuery({
    queryKey: ["company-for-offer", offer?.companyId],
    enabled: Boolean(offer?.companyId),
    queryFn: async () => (await getCompanyById(offer!.companyId)).data as CompanyData,
  });
  const similarJobs = useQuery({
    queryKey: ["similar-offers", offer?.id],
    enabled: Boolean(offer?.offerCategories?.length),
    queryFn: async () => {
      const response = await offersList({
        page: 0,
        size: 5,
        categories: offer!.offerCategories,
        userLat: offer!.latitude,
        userLon: offer!.longitude,
      });
      return response.data.content
        .filter((item) => item.id !== offer!.id && (!item.offerEndsAt || new Date(item.offerEndsAt).getTime() >= Date.now()))
        .slice(0, 4);
    },
  });
  const applicationKey = ["offer-application", id, user.id];
  const application = useQuery({
    queryKey: applicationKey,
    enabled: Boolean(offer?.id && canApply),
    queryFn: async () => Boolean((await getApply(id, user.id)).data.isApplyed),
  });
  const isClosed = Boolean(offer?.offerEndsAt && new Date(offer.offerEndsAt).getTime() < job.dataUpdatedAt);
  const relatedSections = [];
  if (company.data?.id && company.data.name) relatedSections.push({ id: "job-company", label: "Company" });
  if (similarJobs.data?.length) relatedSections.push({ id: "job-similar", label: "Similar jobs" });

  function applicationAction() {
    if (application.data) {
      return (
        <Link to="/@me/applications" className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-emerald-50 px-3 text-sm font-semibold text-emerald-800 hover:underline">
          <CheckCircle2 aria-hidden="true" className="size-4" /> View your application
        </Link>
      );
    }
    if (isClosed) return <ClosedStatus />;
    if (!offer || !canApply) return null;
    if (application.isError) {
      return <button type="button" onClick={() => void application.refetch()} disabled={application.isFetching} className="hp-secondary w-full">Retry application status</button>;
    }
    return (
      <button type="button" onClick={() => setOpen(true)} disabled={application.isPending} className="hp-primary min-h-11 w-full justify-center sm:px-5">
        {application.isPending ? "Checking application status…" : "Apply now"} {!application.isPending && <ArrowRight aria-hidden="true" className="size-4" />}
      </button>
    );
  }

  function confirmApplication() {
    client.setQueryData(applicationKey, true);
    void client.invalidateQueries({ queryKey: ["application-history", user.id] });
    setOpen(false);
  }

  return (
    <div className="bg-[var(--hp-canvas)] pb-8 sm:pb-10">
      <HeroApply
        title={offer?.offerTitle ?? listing?.offerTitle ?? (job.isError ? "Job details are unavailable" : "Job details")}
        city={offer?.offerCityName ?? listing?.offerCityName}
        jobType={offer?.jobType ?? listing?.offerJobType}
        companyName={company.data?.name ?? listing?.companyName}
        companyLogo={company.data?.logoUrl ?? listing?.companyLogo}
        companyHref={company.data?.id && canApply ? `/companies/${company.data.id}` : undefined}
        backToJobs={backToJobs}
        publicPath={!job.isError ? `/offer/${id}` : undefined}
      />
      {offer ? (
        <>
          <DetailsOfferSection offer={offer} action={applicationAction()} relatedSections={relatedSections} />
          <CompanySection offer={offer} company={company.data} />
          {offer.offerCategories?.length > 0 && !similarJobs.isError && (
            <SimilarJobsSection similarJobs={similarJobs.data} backToJobs={backToJobs} />
          )}
          {canApply && <ApplaySection offer={offer} close={open} onClose={() => setOpen(false)} onApplied={confirmApplication} company={company.data} />}
        </>
      ) : (
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
          {job.isError ? (
            <div role="alert" className="hp-panel max-w-xl p-5">
              <p className="text-sm text-[var(--hp-muted)]">We couldn’t load this listing. It may have been removed.</p>
              <button type="button" onClick={() => void job.refetch()} disabled={job.isFetching} className="hp-secondary mt-4">Try again</button>
            </div>
          ) : (
            <div role="status" className="hp-panel max-w-xl space-y-3 p-5">
              <span className="sr-only">Loading job details</span>
              <div aria-hidden="true" className="hp-skeleton h-6 w-1/3" />
              <div aria-hidden="true" className="hp-skeleton h-4 w-full" />
              <div aria-hidden="true" className="hp-skeleton h-4 w-4/5" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function OfferPage() {
  const { id } = useParams();
  const location = useLocation();
  const signedIn = Boolean(localStorage.getItem("token"));
  const backToJobs = jobSearchReturn(location.search, location.pathname.startsWith("/job/"));
  const summary = location.state?.listing as OfferDto | undefined;
  const listing = summary?.id === id ? summary : undefined;

  if (!isJobOfferId(id)) return <HeroApply title="Job details are unavailable" backToJobs={backToJobs} />;
  return signedIn
    ? <CandidateOffer key={id} id={id} listing={listing} backToJobs={backToJobs} />
    : <VisitorOffer key={id} id={id} listing={listing} backToJobs={backToJobs} />;
}
