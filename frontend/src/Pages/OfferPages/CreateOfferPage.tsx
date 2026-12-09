import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import OfferEditorLayout from '../../Sections/OfferSections/OfferEditorLayout';
import BasicInfo from '../../Sections/OfferSections/BasicInfo';
import OfferDetailInfo from '../../Sections/OfferSections/OfferDetailInfo';
import { createOffer } from '../../Services/OfferServices';
import { useMessage } from '../../context/MessageContext';
import useCompanyStore from '../AuthPages/Companystore';
import { getFollowers, sendNotification } from '../../network/lib/user';
import { getErrorMessage } from '../../utils/errorMessage';
import { useOfferEditor } from '../../Sections/OfferSections/useOfferEditor';

export default function CreateOfferPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showMessage } = useMessage();
  const company = useCompanyStore((state) => state.company);
  const editor = useOfferEditor();

  async function publish(event: FormEvent) {
    event.preventDefault();
    if (editor.busy || !company.id || !editor.validateDetails()) return;

    editor.setBusy(true);
    try {
      const { data } = await createOffer({ ...editor.offer, companyId: company.id });
      void queryClient.invalidateQueries({ queryKey: ['company-job-listings', company.id] });
      void queryClient.invalidateQueries({ queryKey: ['hiring-overview', company.id] });
      showMessage('success', 'Candidates can now find this job.', 'Job published');
      navigate(`/company/offers/${data.id}`);
      void getFollowers().then(({ data: followerIds }) =>
        Promise.allSettled((followerIds as string[]).map((followerId) => sendNotification({
          recipientId: followerId, type: 'CREATE_OFFER',
          message: `${company.name} posted a new job`, link: `/job/${data.id}`,
        }))),
      ).catch(() => {});
    } catch (error) {
      showMessage('error', getErrorMessage(error, 'We couldn’t publish this job. Try again.'), 'Job still in editor');
    } finally {
      editor.setBusy(false);
    }
  }

  return (
    <OfferEditorLayout title="Post a job" submitLabel="Publish job" currentStep={editor.currentStep}
      offer={editor.offer} companyName={company.name}
      onExit={() => navigate('/company/offers')} onBack={editor.back} onNext={() => void editor.next()}
      onSubmit={publish} busy={editor.busy}>
      {editor.currentStep === 1 ? <BasicInfo offer={editor.offer} setOffer={editor.setOffer} errors={editor.errors} /> :
        <OfferDetailInfo offer={editor.offer} setOffer={editor.setOffer} errors={editor.errorsDetails} />}
    </OfferEditorLayout>
  );
}
