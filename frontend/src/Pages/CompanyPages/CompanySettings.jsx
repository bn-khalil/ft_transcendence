import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { updateCompanyProfile, deleteCompany } from '../../network/lib/company';
import { deleteUser } from '../../network/lib/auth';
import useCompanyStore from '../AuthPages/Companystore';
import useUserStore from "./../AuthPages/userStore.ts";
import { CompanyDetailsForm, SocialLinksForm, useCompanyForm } from './SharedCompanyForm';
import ConfirmationDialog from '../../Components/Common/ConfirmationDialog';

function CompanySettings() {
  const navigate = useNavigate();
  const { company } = useCompanyStore();
  const isOnboarding = !company.isComplete;
  const [activeTab, setActiveTab] = useState('Overview');
  const [saveError, setSaveError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const form = useCompanyForm(company);
  const busy = form.uploading || form.formState.isSubmitting;

  async function saveProfile(values) {
    setSaveError('');

    try {
      const { data } = await updateCompanyProfile({ ...values, id: company.id});
      useCompanyStore.setState({ company: data });
      useUserStore.getState().setUserValue('isComplete', data.isComplete);
      navigate('/company/profile', { replace: isOnboarding });
    } catch {
      setSaveError('Could not save your company profile. Please try again.');
    }
  }

  function showInvalidSection(errors) {
    setActiveTab(!isOnboarding && errors.socialLinks ? 'Social Links' : 'Overview');
  }

  async function handleDeleteCompany() {
    setConfirmingDelete(false);
    try {
      await deleteCompany(company.id);
      await deleteUser();
      handleLogout('/accounts/login');
    } catch {
      setSaveError('Could not delete company. Please try again.');
    }
  }

  function handleLogout(path = '/') {
    localStorage.removeItem('token');
    useUserStore.persist.clearStorage();
    useCompanyStore.persist.clearStorage();
    window.location.replace(path);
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
            {['Overview', 'Social Links'].map((tab) => (
              <button key={tab} type="button" disabled={busy} onClick={() => setActiveTab(tab)}
                className={activeTab === tab ? 'border-b-2 border-[#FF8C42] font-bold text-[#1a1a2e]' : 'text-gray-500'}>
                {tab}
              </button>
            ))}
          </div>
        )}

        {saveError && <p role="alert" className="mb-4 text-sm text-red-600">{saveError}</p>}

        {isOnboarding || activeTab === 'Overview' ? (
          <CompanyDetailsForm companyId={company.id} uploading={form.uploading} setUploading={form.setUploading} />
        ) : <SocialLinksForm />}

        <div className="mt-8 flex flex-col gap-6 border-t border-gray-200 pt-6 sm:flex-row sm:justify-between sm:items-center">
          <button type="submit" disabled={busy} className="bg-[#FF8C42] px-8 py-3 text-white disabled:opacity-60 cursor-pointer font-medium">
            {busy ? 'Please wait...' : isOnboarding ? 'Complete Profile' : 'Save Changes'}
          </button>
          <div className="flex gap-4">
            {!isOnboarding && (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                disabled={busy}
                className="bg-rose-600 hover:bg-rose-700 px-6 py-3 text-white cursor-pointer font-medium"
              >
                Delete Company
              </button>
            )}
            <button type="button" onClick={() => handleLogout()} className="bg-gray-600 hover:bg-gray-700 px-6 py-3 text-white cursor-pointer font-medium">
              Logout
            </button>
          </div>
        </div>
        {confirmingDelete && (
          <ConfirmationDialog
            title="Delete company"
            message="Are you sure you want to delete this company? All job offers and company data will be permanently deleted."
            onConfirm={handleDeleteCompany}
            onCancel={() => setConfirmingDelete(false)}
          />
        )}
      </form>
    </FormProvider>
  );
}

export default CompanySettings;
