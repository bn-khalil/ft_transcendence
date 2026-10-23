import useUserStore from '../AuthPages/store';
import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { updateCompanyProfile } from '../../network/lib/company';
import CompanyDetailsForm from './components/CompanyDetailsForm';
import { SocialLinksForm } from './components/SocialLinksForm';
import { useCompanyForm } from './useCompanyForm';

function CompanySettings() {
  const navigate = useNavigate();
  const { company, setCompany } = useOutletContext();
  const [activeTab, setActiveTab] = useState('Overview');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const form = useCompanyForm(company);

  const saveProfile = async (values) => {
    if (!company?.id) {
      setSaveError('Could not find your company profile. Please refresh and try again.');
      return;
    }

    setSaving(true);
    setSaveError('');

    try {
      await updateCompanyProfile({ ...values, id: company.id });
      setCompany({ ...company, ...values });
      navigate('/company/profile');
    } catch {
      setSaveError('Could not save your company profile. Please try again.');
    } finally {
      setSaving(false);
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
    useUserStore.getState().setUser({});
    navigate('/', { replace: true });
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(saveProfile, showInvalidSection)} className="max-w-5xl px-7 py-9">
        <div className="mb-2 flex gap-4 border-b border-gray-200 pb-3 sm:gap-8">
          {['Overview', 'Social Links'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? 'border-b-2 border-[#FF8C42] font-bold text-[#1a1a2e]' : 'text-gray-500'}
            >
              {tab}
            </button>
          ))}
        </div>

        {saveError && <p role="alert" className="mb-4 text-sm text-red-600">{saveError}</p>}

        {activeTab === 'Overview' ? (
          <CompanyDetailsForm companyId={company?.id} logoBesideUpload onLogout={handleLogout} saving={saving} />
        ) : (
          <SocialLinksForm onLogout={handleLogout} saving={saving} />
        )}
      </form>
    </FormProvider>
  );
}

export default CompanySettings;
