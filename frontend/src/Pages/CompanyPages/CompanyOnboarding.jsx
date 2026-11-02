import { useCompany } from './CompanyProvider';
import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import useUserStore from "./../AuthPages/userStore.ts";
import { updateCompanyProfile } from '../../network/lib/company';
import { CompanyDetailsForm, SocialLinksForm, useCompanyForm } from './SharedCompanyForm';

function CompanyOnboarding() {
  const navigate = useNavigate();
  const setUserValue = useUserStore((state) => state.setUserValue);
  const { company, setCompany } = useCompany();
  const [saveError, setSaveError] = useState('');
  const form = useCompanyForm(company);
  const saving = form.formState.isSubmitting;

  const completeProfile = async (values) => {
    if (form.uploadLock.current) return;

    setSaveError('');

    try {
      const { data } = await updateCompanyProfile({ ...values, id: company.id });
      setCompany(data);
      setUserValue('isComplete', data.isComplete);
      navigate('/company/profile', { replace: true });
    } catch {
      setSaveError('Could not save your company profile. Please try again.');
    }
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(completeProfile)} className="mx-auto max-w-3xl p-6 font-sans">
        <h1 className="mb-2 text-3xl font-bold">Complete Profile</h1>
        <p className="mb-6 text-gray-600">Only your company name and logo are required. You can add the other details later.</p>
        {saveError && <p role="alert" className="mb-4 text-red-600">{saveError}</p>}
        <CompanyDetailsForm companyId={company.id} uploading={form.uploading} setUploading={form.setUploading} uploadLock={form.uploadLock} />
        <hr className="my-5 border-t border-gray-200" />
        <SocialLinksForm />
        <button type="submit" disabled={saving || form.uploading} className="bg-[#FF8C42] px-6 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60">
          {form.uploading ? 'Uploading image...' : saving ? 'Saving...' : 'Complete Profile'}
        </button>
      </form>
    </FormProvider>
  );
}

export default CompanyOnboarding;
