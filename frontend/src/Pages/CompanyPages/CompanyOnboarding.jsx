import { useCompany } from './CompanyProvider';
import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { updateCompanyProfile } from '../../network/lib/company';
import useUserStore from '../AuthPages/store';
import { CompanyDetailsForm, SocialLinksForm, useCompanyForm } from './SharedCompanyForm';

function CompanyOnboarding() {
  const navigate = useNavigate();


  // const setUserValue = useUserStore((state) => state.setUserValue);


  function set_value(state) {
    return state.setUserValue;
  }

  const setUserValue = useUserStore(set_value);




  const { company, setCompany } = useCompany();


  const [saveError, setSaveError] = useState('');


  const form = useCompanyForm(company);


  const saving = form.formState.isSubmitting;




  async function completeProfile(values) {
    setSaveError('');

    try {
      const { data } = await updateCompanyProfile({ ...values, id: company.id });
      setCompany(data);
      setUserValue('isComplete', data.isComplete);
      navigate('/company/profile', { replace: true });
    } catch {
      setSaveError('Could not save your company profile. Please try again.');
    }
  }

  function getSubmitButtonText() {
    if (form.uploading) {
      return 'Uploading image...';
    }

    if (saving) {
      return 'Saving...';
    }

    return 'Complete Profile';
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(completeProfile)} className="mx-auto max-w-3xl p-6 font-sans">
        <h1 className="mb-2 text-3xl font-bold">Complete Profile</h1>
        <p className="mb-6 text-gray-600">Only your company name and logo are required. You can add the other details later.</p>
        {saveError && <p role="alert" className="mb-4 text-red-600">{saveError}</p>}
        <CompanyDetailsForm companyId={company.id} uploading={form.uploading} setUploading={form.setUploading} />
        <hr className="my-5 border-t border-gray-200" />
        <SocialLinksForm />
        <button type="submit" disabled={saving || form.uploading} className="bg-[#FF8C42] px-6 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60">
          {getSubmitButtonText()}
        </button>
      </form>
    </FormProvider>
  );
}

export default CompanyOnboarding;
