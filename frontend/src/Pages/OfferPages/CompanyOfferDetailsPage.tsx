import { ArrowLeft, Pencil, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import OfferEditorLayout from '../../Sections/OfferSections/OfferEditorLayout';
import BasicInfo from '../../Sections/OfferSections/BasicInfo';
import OfferDetailInfo from '../../Sections/OfferSections/OfferDetailInfo';
import DetailsOfferSection from '../../Sections/OfferSections/DetailsOfferSection';
import { deleteOffer, editOffer, getOffer } from '../../Services/OfferServices';
import { useMessage } from '../../context/MessageContext';
import useCompanyStore from '../AuthPages/Companystore';
import ConfirmationDialog from "../../Components/Common/ConfirmationDialog";
import { getErrorMessage } from "../../utils/errorMessage";
import { useOfferEditor } from '../../Sections/OfferSections/useOfferEditor';

function CompanyOfferDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const editor = useOfferEditor();
  const { busy, setBusy } = editor;
  const { showMessage } = useMessage();
  const company = useCompanyStore((state) => state.company);

  const detailsQueryKey = ['company-job-details', company.id, id];
  const details = useQuery({
    queryKey: detailsQueryKey,
    enabled: Boolean(id && company.id),
    queryFn: async () => {
      if (!id) throw new Error('Missing job ID');
      const { data } = await getOffer(id);
      if (data.companyId !== company.id) throw new Error('This job belongs to another company.');
      return data;
    },
    retry: false,
  });
  const offerDetails = details.data;

  const handleDelete = async () => {
    if (!id || !offerDetails || busy) return;
    setConfirming(false);
    setBusy(true);
    try {
      await deleteOffer(id);
      void queryClient.invalidateQueries({ queryKey: ['company-job-listings', company.id] });
      void queryClient.invalidateQueries({ queryKey: ['hiring-overview', company.id] });
      showMessage('success', 'Offer deleted successfully', 'Delete Offer');
      navigate('/company/offers');
    } catch (error) {
      showMessage('error', getErrorMessage(error, 'Failed to delete the offer. Please try again.'), 'Delete Failed');
    } finally {
      setBusy(false);
    }
  };

  async function handleEditOffer(event: React.FormEvent) {
    event.preventDefault();
    if (!id || busy || !editor.validateDetails()) return;
    setBusy(true);
    try {
      const { data } = await editOffer(id, { ...editor.offer, companyId: company.id });
      queryClient.setQueryData(detailsQueryKey, data);
      void queryClient.invalidateQueries({ queryKey: ['company-job-listings', company.id] });
      void queryClient.invalidateQueries({ queryKey: ['hiring-overview', company.id] });
      setIsEditing(false);
      showMessage('success', 'Your changes are live.', 'Job updated');
    } catch (error) {
      showMessage('error', getErrorMessage(error, 'We couldn’t save your changes. Try again.'), 'Job update failed');
    } finally {
      setBusy(false);
    }
  }

  if (!isEditing) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9">
        <header className="mb-6 border-b border-[var(--hp-line)] pb-5">
          <button type="button" onClick={() => navigate("/company/offers")} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--hp-muted)] hover:text-[var(--hp-accent-ink)]">
            <ArrowLeft aria-hidden="true" className="size-4" /> Job listings
          </button>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="hp-heading break-words text-3xl sm:text-4xl">{offerDetails?.offerTitle || "Offer details"}</h1>
            <div className="flex flex-wrap gap-2">
              {offerDetails && <Link to={`/applications?offer=${offerDetails.id}`} className="hp-primary">
                <Users aria-hidden="true" className="size-4" /> Review applicants
              </Link>}
              <button
                type="button"
                disabled={!offerDetails || busy}
                onClick={() => {
                  if (!offerDetails) return;
                  editor.begin(offerDetails);
                  setIsEditing(true);
                }}
                className="hp-secondary"
              >
                <Pencil aria-hidden="true" className="size-4" /> Edit job
              </button>
              <button type="button" onClick={() => setConfirming(true)} disabled={!offerDetails || busy} className="hp-secondary !text-rose-800 hover:!bg-rose-50">
                <Trash2 aria-hidden="true" className="size-4" /> Delete
              </button>
            </div>
          </div>
        </header>
        {offerDetails ? (
          <DetailsOfferSection offer={offerDetails} className="w-full" />
        ) : details.isPending && company.id && id ? (
          <p role="status" className="hp-panel p-5 text-sm text-[var(--hp-muted)]">Loading job details…</p>
        ) : (
          <div role="alert" className="hp-panel p-5">
            <p className="font-semibold">We couldn’t open this job listing.</p>
            {id && company.id && <button type="button" className="hp-secondary mt-3" onClick={() => void details.refetch()} disabled={details.isFetching}>Try again</button>}
          </div>
        )}
        {confirming && (
          <ConfirmationDialog title="Delete this job listing?" message={`${offerDetails?.offerTitle ?? 'This role'} will be removed from your published listings.`} onCancel={() => setConfirming(false)} onConfirm={() => void handleDelete()} />
        )}
      </div>
    );
  }

  return (
    <OfferEditorLayout
      title="Edit job"
      submitLabel="Save changes"
      currentStep={editor.currentStep}
      offer={editor.offer}
      companyName={company.name}
      onExit={() => setIsEditing(false)}
      onBack={editor.back}
      onNext={() => void editor.next()}
      onSubmit={handleEditOffer}
      busy={busy}
    >
      {editor.currentStep === 1 ? <BasicInfo offer={editor.offer} setOffer={editor.setOffer} errors={editor.errors} /> : (
        <OfferDetailInfo offer={editor.offer} setOffer={editor.setOffer} errors={editor.errorsDetails} />
      )}
    </OfferEditorLayout>
  );
}

export default CompanyOfferDetailsPage;
