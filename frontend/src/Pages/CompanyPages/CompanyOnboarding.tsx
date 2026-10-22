import { useEffect, useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { getCompanyProfile, updateCompanyProfile } from '../../network/lib/company';
import useUserStore from '../AuthPages/store';
import { type CompanyProfileValues, type CompanyProfileSource } from './companyForm';
import CompanyDetailsForm from './components/CompanyDetailsForm';
import { SocialLinksForm } from './components/SocialLinksForm';
import { useCompanyForm } from './useCompanyForm';

function CompanyOnboarding() {
  const navigate = useNavigate();
  const setUserValue = useUserStore((state) => state.setUserValue);
  const [company, setCompany] = useState<CompanyProfileSource | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const form = useCompanyForm(company);

  useEffect(() => {
    getCompanyProfile()
      .then(({ data }) => setCompany(data))
      .catch(() => setSaveError('Could not load your company profile. Please sign in again.'))
      .finally(() => setLoading(false));
  }, []);

  const completeProfile = async (values: CompanyProfileValues) => {
    if (!company?.id) {
      setSaveError('Could not find your company profile. Please refresh and try again.');
      return;
    }

    setSaving(true);
    setSaveError('');

    try {
      await updateCompanyProfile({ ...values, id: company.id });
      setUserValue('isComplete', true);
      navigate('/company/profile', { replace: true });
    } catch {
      setSaveError('Could not save your company profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading your company profile...</div>;
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(completeProfile)} className="mx-auto max-w-3xl p-6 font-sans">
        <h1 className="mb-2 text-3xl font-bold">Complete Profile</h1>
        <p className="mb-6 text-gray-600">Only your company name and logo are required. You can add the other details later.</p>
        {saveError && <p role="alert" className="mb-4 text-red-600">{saveError}</p>}
        <CompanyDetailsForm companyId={company?.id} hideSaveButton logoBesideUpload />
        <hr className="my-5 border-t border-gray-200" />
        <SocialLinksForm hideSaveButton />
        <button type="submit" disabled={saving} className="rounded-none bg-[#FF8C42] px-6 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60">
          {saving ? 'Saving...' : 'Complete Profile'}
        </button>
      </form>
    </FormProvider>
  );
}

export default CompanyOnboarding;
