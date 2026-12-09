import { useEffect, useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ExternalLink } from 'lucide-react';
import { updateCompanyProfile, deleteCompany } from '../../network/lib/company';
import { deleteUser } from '../../network/lib/auth';
import useCompanyStore from '../AuthPages/Companystore';
import useUserStore from "./../AuthPages/userStore.ts";
import { CompanyDetailsForm, SocialLinksForm, companyFormValues, useCompanyForm } from './SharedCompanyForm';
import ConfirmationDialog from '../../Components/Common/ConfirmationDialog';
import Logo from '../../Components/Common/Logo';
import { clearAccountSession } from '../AuthPages/accountSession';
import { accountError } from '../AuthPages/accountError';
import '../AuthPages/account.css';

function CompanySettings() {
  const navigate = useNavigate();
  const { search, hash } = useLocation();
  const { company } = useCompanyStore();
  const isOnboarding = !company.isComplete;
  const [activeTab, setActiveTab] = useState(() => new URLSearchParams(search).get('section') === 'social' ? 'Social Links' : 'Overview');
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const form = useCompanyForm(company);
  const busy = form.uploading || form.formState.isSubmitting;

  useEffect(() => {
    if (!isOnboarding && activeTab === 'Overview' && hash === '#company-workplace') {
      const section = document.getElementById('company-workplace');
      section?.focus({ preventScroll: true });
      section?.scrollIntoView({ block: 'start' });
    }
  }, [activeTab, hash, isOnboarding]);

  async function saveProfile(values) {
    setSaveError('');
    setSaved(false);

    try {
      const { data } = await updateCompanyProfile({ ...values, id: company.id});
      useCompanyStore.setState({ company: data });
      useUserStore.getState().setUserValue('isComplete', data.isComplete);
      if (isOnboarding) {
        navigate('/company/dashboard', { replace: true });
        return;
      }
      form.reset(companyFormValues(data));
      setSaved(true);
    } catch (error) {
      setSaveError(accountError(error, 'Couldn’t save your company profile. Please try again.'));
    }
  }

  function showInvalidSection(errors) {
    const section = !isOnboarding && errors.socialLinks ? 'Social Links' : 'Overview';
    setActiveTab(section);
    setSaved(false);
    if (errors.logoUrl) setSaveError('Upload a company logo to complete these details.');
    else setSaveError('Review the highlighted fields before saving.');
    window.requestAnimationFrame(() => {
      const firstInvalid = document.querySelector('[data-company-settings] [aria-invalid="true"]');
      firstInvalid?.focus();
    });
  }

  async function handleDeleteCompany() {
    setConfirmingDelete(false);
    setDeleting(true);
    setSaveError('');
    try {
      await deleteCompany(company.id);
      await deleteUser();
      handleLogout('/accounts/login');
    } catch {
      setSaveError('Could not delete company. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  function handleLogout(path = '/') {
    clearAccountSession();
    navigate(path, { replace: true });
  }

  return (
    <FormProvider {...form}>
      <form data-company-settings noValidate onSubmit={form.handleSubmit(saveProfile, showInvalidSection)} onChange={() => setSaved(false)} className="mx-auto max-w-5xl space-y-6 px-4 py-7 sm:px-8 sm:py-10">
        {isOnboarding && (
          <nav aria-label="Company setup" className="flex items-center justify-between gap-3 border-b border-[var(--hp-line)] pb-4">
            <Logo />
            <button type="button" onClick={() => handleLogout('/accounts/login')} className="hp-secondary">Sign out</button>
          </nav>
        )}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="hp-heading">{isOnboarding ? 'Complete your company profile' : 'Company settings'}</h1>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-[var(--hp-muted)]">{isOnboarding
              ? 'Add a name, logo and description before opening your hiring workspace.'
              : 'Manage the company information candidates see on HirePath.'}</p>
          </div>
          {!isOnboarding && <Link to="/company/profile" className="hp-secondary"><ExternalLink size={16} aria-hidden="true" /> View profile</Link>}
        </header>

        {saveError && <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{saveError}</p>}

        <div className="hp-panel overflow-hidden rounded-2xl">
          {!isOnboarding && (
            <nav aria-label="Company settings sections" className="hp-account-tabs m-4 sm:mx-6 sm:mt-6 sm:mb-0">
              {['Overview', 'Social Links'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  disabled={busy}
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={activeTab === tab}
                  aria-controls="company-settings-fields"
                  className="hp-account-tab disabled:opacity-60"
                >
                  {tab}
                </button>
              ))}
            </nav>
          )}
          <div id="company-settings-fields" className="p-4 sm:p-6">
            {isOnboarding || activeTab === 'Overview' ? (
              <CompanyDetailsForm companyId={company.id} uploading={form.uploading} setUploading={form.setUploading} onboarding={isOnboarding} />
            ) : <SocialLinksForm />}
          </div>
          <div className="flex flex-wrap items-center justify-start gap-3 border-t border-[var(--hp-line)] bg-[var(--hp-canvas)] p-4 sm:px-6">
            <button type="submit" disabled={busy || deleting || (!isOnboarding && !form.formState.isDirty)} className="hp-primary">
              {form.uploading ? 'Uploading…' : form.formState.isSubmitting ? 'Saving…' : isOnboarding ? 'Complete profile' : 'Save changes'}
              {isOnboarding && <ArrowRight size={17} aria-hidden="true" />}
            </button>
            {saved && !form.formState.isDirty && <p role="status" className="inline-flex items-center gap-1.5 text-sm text-[var(--hp-positive)]"><Check size={17} aria-hidden="true" /> Changes saved.</p>}
          </div>
        </div>
        {!isOnboarding && <section className="hp-panel rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
            <h2 className="hp-heading text-lg">Account</h2>
            <button type="button" disabled={deleting} onClick={() => handleLogout('/accounts/login')} className="hp-secondary">Sign out</button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hp-line)] p-4 sm:px-6">
              <div>
                <h3 className="text-sm font-semibold">Delete company</h3>
                <p className="mt-1 text-sm text-[var(--hp-muted)]">Permanently remove the company and its job offers.</p>
              </div>
              <button type="button" onClick={() => setConfirmingDelete(true)} disabled={busy || deleting} className="hp-secondary !border-rose-200 !text-rose-800 hover:!bg-rose-50">
                {deleting ? 'Deleting…' : 'Delete company'}
              </button>
            </div>
        </section>}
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
