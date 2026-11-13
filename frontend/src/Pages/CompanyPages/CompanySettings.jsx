import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { updateCompanyProfile, deleteCompany } from '../../network/lib/company';
import { useCompany } from './CompanyProvider';
import useCompanyStore from '../AuthPages/Companystore';
import useUserStore from "./../AuthPages/userStore.ts";
import { CompanyDetailsForm, SocialLinksForm, useCompanyForm } from './SharedCompanyForm';

function CompanySettings() {
  const navigate = useNavigate();
  const { company, setCompany } = useCompany();
  const isOnboarding = !company.isComplete;
  const [activeTab, setActiveTab] = useState('Overview');
  const [saveError, setSaveError] = useState('');
  const form = useCompanyForm(company);
  const saving = form.formState.isSubmitting;

  async function saveProfile(values) {
    setSaveError('');

    try {
      const { data } = await updateCompanyProfile({ ...values, id: company.id});
      setCompany(data);
      useUserStore.getState().setUserValue('isComplete', data.isComplete);
      navigate('/company/profile', { replace: isOnboarding });
    } catch {
      setSaveError('Could not save your company profile. Please try again.');
    }
  }

  function showInvalidSection(errors) {
    if (!isOnboarding && errors.socialLinks) {
      setActiveTab('Social Links');
    } else {
      setActiveTab('Overview');
    }
  }

  async function handleDeleteCompany() {
    if (!window.confirm('Are you sure you want to delete this company? All job offers and company data will be permanently deleted.')) {
      return;
    }
    try {
      await deleteCompany(company.id);
      localStorage.removeItem('token');
      useUserStore.persist.clearStorage();
      useCompanyStore.persist.clearStorage();
      window.location.replace('/accounts/login');
    } catch {
      setSaveError('Could not delete company. Please try again.');
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    useUserStore.persist.clearStorage();
    useCompanyStore.persist.clearStorage();
    window.location.replace('/');
  }

  function getTabClassName(tab) {
    if (activeTab === tab) {
      return 'border-b-2 border-[#FF8C42] font-bold text-[#1a1a2e]';
    }

    return 'text-gray-500';
  }

  function renderTab(tab) {
    function selectTab() {
      setActiveTab(tab);
    }

    return (
      <button
        key={tab}
        type="button"
        disabled={form.uploading || saving}
        onClick={selectTab}
        className={getTabClassName(tab)}
      >
        {tab}
      </button>
    );
  }

  function renderActiveForm() {
    if (isOnboarding || activeTab === 'Overview') {
      return <CompanyDetailsForm companyId={company.id} uploading={form.uploading} setUploading={form.setUploading} />;
    }

    return <SocialLinksForm />;
  }

  function getSaveButtonText() {
    if (form.uploading) {
      return 'Uploading image...';
    }

    if (saving) {
      return 'Saving...';
    }

    if (isOnboarding) {
      return 'Complete Profile';
    }

    return 'Save Changes';
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(saveProfile, showInvalidSection)} className={`max-w-5xl px-7 py-9 ${isOnboarding ? 'mx-auto' : ''}`}>
        {isOnboarding && (
          <>
            <h1 className="mb-2 text-3xl font-bold">Complete Profile</h1>
            <p className="mb-6 text-gray-600">Your company name, logo, and description are required. You can add the other details later.</p>
          </>
        )}

        {!isOnboarding && (
          <div className="mb-2 flex gap-4 border-b border-gray-200 pb-3 sm:gap-8">
            {['Overview', 'Social Links'].map(renderTab)}
          </div>
        )}

        {saveError && <p role="alert" className="mb-4 text-sm text-red-600">{saveError}</p>}

        {renderActiveForm()}

        <div className="mt-8 flex flex-col gap-6 border-t border-gray-200 pt-6 sm:flex-row sm:justify-between sm:items-center">
          <button type="submit" disabled={saving || form.uploading} className="bg-[#FF8C42] px-8 py-3 text-white disabled:opacity-60 cursor-pointer font-medium">
            {getSaveButtonText()}
          </button>
          <div className="flex gap-4">
            {!isOnboarding && (
              <button
                type="button"
                onClick={handleDeleteCompany}
                className="bg-rose-600 hover:bg-rose-700 px-6 py-3 text-white cursor-pointer font-medium"
              >
                Delete Company
              </button>
            )}
            <button type="button" onClick={handleLogout} className="bg-gray-600 hover:bg-gray-700 px-6 py-3 text-white cursor-pointer font-medium">
              Logout
            </button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}

export default CompanySettings;
