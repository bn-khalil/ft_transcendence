import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';
import { Toast } from './toast';
import type { CompanyData, ToastState } from './types';

const createEmptyCompany = (): CompanyData => ({
  name: '', description: '', logoUrl: '', url: '', bio: '', companyOffers: '',
  companyTeam: '', socialLinks: [], photoUrls: [], industry: 'Technology',
  employees: '1 - 50', foundedDate: new Date().toISOString().split('T')[0],
  locations: [], techStack: [],
});

// This page only renders for first-time companies (see CompanyGuard).
function CompanyOnboarding() {
  const navigate = useNavigate();

  const [company, setCompany] = useState<CompanyData>(createEmptyCompany());
  const [activeCompanyId, setActiveCompanyId] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

  const showToast = (message: string, type: ToastState['type'] = 'success') => {
    setToast({ show: true, message, type });
    window.setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  // Reuse an unfinished draft when one exists; otherwise create the first draft.
  useEffect(() => {
    const loadOrCreateDraft = async () => {
      try {
        const currentResponse = await fetch(`${API_BASE}/current`);
        const response = currentResponse.ok
          ? currentResponse
          : await fetch(`${API_BASE}/draft`, { method: "POST" });

        if (!response.ok) throw new Error("Failed to load or create a company draft");

        const data = await response.json();
        setActiveCompanyId(data.id);
        setCompany((prev) => ({ ...prev, ...data }));
      } catch (err) {
        showToast((err as Error).message, "error");
      } finally {
        setLoading(false);
      }
    };

    loadOrCreateDraft();
  }, []);

  const handleFieldChange = <K extends keyof CompanyData>(field: K, value: CompanyData[K]) =>
    setCompany((prev) => ({ ...prev, [field]: value }));

  const isSaveLocked =
    saving || !company.name.trim() || company.photoUrls.filter((p) => p?.trim?.()).length !== 3;

  const handleSave = async () => {
    if (!activeCompanyId) return;
    if (isSaveLocked) {
      showToast('Add a company name and exactly 3 photos before saving.', 'error');
      return;
    }
    setSaving(true);

    const cleanArray = (arr: string[]) => arr.filter((item) => item?.trim?.());

    const updateDto = {
      name: company.name,
      description: company.description,
      logoUrl: company.logoUrl,
      bio: company.bio,
      url: company.url?.trim() || null,
      companyOffers: company.companyOffers,
      companyTeam: company.companyTeam,
      companyContact: company.companyContact || '',
      photoUrls: company.photoUrls,
      industry: company.industry,
      employees: company.employees,
      foundedDate: company.foundedDate,
      socialLinks: cleanArray(company.socialLinks),
      locations: cleanArray(company.locations),
      techStack: cleanArray(company.techStack),
    };

    try {
      const res = await fetch(`${API_BASE}/${activeCompanyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateDto),
      });
      if (!res.ok) throw new Error('Failed to save company');
      showToast('Profile completed successfully!');
      window.setTimeout(() => navigate('/company/setting'), 1200);
    } catch (err) {
      showToast(`Failed to save: ${(err as Error).message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 w-full max-w-5xl mx-auto relative overflow-x-hidden">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e] mb-6">Complete your company profile</h1>
        <p className="mb-6 text-gray-500 text-sm">
          You need a company name and exactly 3 photos to finish onboarding.
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#FF8C42] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <OverviewTab
              data={company}
              onChange={handleFieldChange}
              onSave={handleSave}
              saving={saving}
              showToast={showToast}
              hideSaveButton
            />
            <div className="mt-10">
              <SocialLinksTab
                data={company}
                onChange={handleFieldChange}
                onSave={handleSave}
                saving={saving}
                hideSaveButton
              />
            </div>

            {/* One shared save button for the whole onboarding page */}
            <div className="flex justify-end mt-10 pt-8 border-t border-gray-200">
              <button
                onClick={handleSave}
                disabled={isSaveLocked}
                className="bg-[#FF8C42] hover:bg-[#e67d3a] text-white px-8 py-3 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60 min-w-[160px]"
              >
                {saving ? 'Saving...' : 'Complete Profile'}
              </button>
            </div>
          </>
        )}
      </main>

      <Toast toast={toast} />
    </div>
  );
}

export default CompanyOnboarding;