import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { updateCompanyProfile } from '../../network/lib/company';
import { useCompany } from './CompanyProvider';
import useUserStore from "./../AuthPages/userStore.ts";
import { CompanyDetailsForm, SocialLinksForm, useCompanyForm } from './SharedCompanyForm';

function CompanySettings() {
  const navigate = useNavigate();
  const { company, setCompany } = useCompany();
  const [activeTab, setActiveTab] = useState('Overview');
  const [saveError, setSaveError] = useState('');
  const form = useCompanyForm(company);
  const saving = form.formState.isSubmitting;

  const saveProfile = async (values) => {
    if (form.uploadLock.current) return;

    setSaveError('');

    try {
      const { data } = await updateCompanyProfile({ ...values, id: company.id });
      setCompany(data);
      navigate('/company/profile');
    } catch {
      setSaveError('Could not save your company profile. Please try again.');
    }
  };

  const showInvalidSection = (errors) => {
    if (errors.socialLinks) {
      setActiveTab('Social Links');
    } else {
      setActiveTab('Overview');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    useUserStore.persist.clearStorage();
    window.location.replace('/');
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(saveProfile, showInvalidSection)} className="max-w-5xl px-7 py-9">
        <div className="mb-2 flex gap-4 border-b border-gray-200 pb-3 sm:gap-8">
          {['Overview', 'Social Links'].map((tab) => (
            <button
              key={tab}
              type="button"
              disabled={form.uploading || saving}
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? 'border-b-2 border-[#FF8C42] font-bold text-[#1a1a2e]' : 'text-gray-500'}
            >
              {tab}
            </button>
          ))}
        </div>

        {saveError && <p role="alert" className="mb-4 text-sm text-red-600">{saveError}</p>}

        {activeTab === 'Overview' ? (
          <CompanyDetailsForm companyId={company.id} uploading={form.uploading} setUploading={form.setUploading} uploadLock={form.uploadLock} />
        ) : (
          <SocialLinksForm />
        )}

        <div className="mt-8 flex flex-col gap-6 border-t border-gray-200 pt-6 sm:flex-row sm:justify-between">
          <button type="submit" disabled={saving || form.uploading} className="bg-[#FF8C42] px-8 py-3 text-white disabled:opacity-60">
            {form.uploading ? 'Uploading image...' : saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={handleLogout} className="bg-red-600 px-8 py-3 text-white">
            Logout
          </button>
        </div>
      </form>
    </FormProvider>
  );
}

export default CompanySettings;
