import { useEffect, useState, type FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_BASE, TABS } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';
import { Toast } from './toast';
import type { CompanyData, CompanySettingsProps, TabName, ToastType, ToastState } from './types';

const createEmptyCompany = (): CompanyData => ({
  name: '', description: '', logoUrl: '', url: '', bio: '', companyOffers: '',
  companyTeam: '', socialLinks: [], photoUrls: [], industry: 'Technology',
  employees: '1 - 50', foundedDate: new Date().toISOString().split('T')[0],
  locations: [], techStack: [],
});

const CompanySettings: FC<CompanySettingsProps> = ({ companyId }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const passedCompany = (location.state as { company?: CompanyData } | null)?.company;
  const [activeTab, setActiveTab] = useState<TabName>('Overview');
  const [company, setCompany] = useState<CompanyData>(passedCompany || createEmptyCompany());
  const [activeCompanyId, setActiveCompanyId] = useState(companyId || passedCompany?.id);
  const [loading, setLoading] = useState(!passedCompany);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  useEffect(() => {
    if (passedCompany?.id) {
      setActiveCompanyId(passedCompany.id);
      setLoading(false);
      return;
    }
    const loadCompany = async () => {
      try {
        const res = await fetch(companyId ? `${API_BASE}/${companyId}` : `${API_BASE}/current`);
        if (!res.ok) throw new Error('Failed to fetch company');
        const data = await res.json();
        setActiveCompanyId(data.id);
        setCompany((prev) => ({
          ...prev,
          ...data,
          description: data.description ?? '',
          logoUrl: data.logoUrl ?? '',
          url: data.url ?? '',
          bio: data.bio ?? '',
          companyOffers: data.companyOffers ?? '',
          companyTeam: data.companyTeam ?? '',
          companyContact: data.companyContact ?? '',
          socialLinks: data.socialLinks ?? [],
          photoUrls: data.photoUrls ?? [],
        }));
      } catch (err) {
        console.warn('Using empty data:', (err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadCompany();
  }, [companyId, passedCompany]);

  const handleFieldChange = <K extends keyof CompanyData>(field: K, value: CompanyData[K]) =>
    setCompany((prev) => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    if (!activeCompanyId) return;
    setSaving(true);
    setError(null);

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
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 15000);
      const res = await fetch(`${API_BASE}/${activeCompanyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateDto),
        signal: controller.signal,
      });
      window.clearTimeout(timeout);
      const responseText = await res.text();
      if (!res.ok) {
        let message = responseText || `Update failed (${res.status})`;
        try {
          message = JSON.parse(responseText).message || message;
        } catch {
          // Keep the plain response when the backend does not return JSON.
        }
        throw new Error(message);
      }

      const data = responseText ? JSON.parse(responseText) : company;
      setCompany((prev) => ({ ...prev, ...data }));
      showToast('Changes saved successfully!', 'success');
      window.setTimeout(() => navigate('/'), 800);
    } catch (err) {
      const message = (err as Error).name === 'AbortError'
        ? 'Save timed out. Please check that the backend is running.'
        : (err as Error).message;
      setError(message);
      showToast(`Failed to save: ${message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <div className="min-h-screen flex flex-col transition-all duration-300">
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 w-full max-w-5xl mx-auto relative overflow-x-hidden">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e] mb-6">Settings</h1>
          <div className="flex gap-6 sm:gap-8 border-b border-gray-200 mb-6 sm:mb-8 overflow-x-auto whitespace-nowrap [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'text-[#1a1a2e] border-[#FF8C42]'
                    : 'text-gray-500 border-transparent hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-[#FF8C42] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'Overview' && (
                <OverviewTab
                  data={company}
                  onChange={handleFieldChange}
                  onSave={handleSave}
                  saving={saving}
                  showToast={showToast}
                />
              )}
              {activeTab === 'Social Links' && (
                <SocialLinksTab
                  data={company}
                  onChange={handleFieldChange}
                  onSave={handleSave}
                  saving={saving}
                />
              )}
            </>
          )}

        </main>
      </div>

      <Toast toast={toast} />
    </div>
  );
};

export default CompanySettings;