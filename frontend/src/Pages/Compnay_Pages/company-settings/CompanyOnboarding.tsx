import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, validateCompanyProfile, isCompanyProfileComplete } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';

export function CompanyOnboarding() {
  const navigate = useNavigate();
  const [company, setCompany] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/current`)
      .then((res) => {
        if (res.ok) return res.json();
        return fetch(`${API_BASE}/draft`, { method: 'POST' }).then((r) => {
          if (!r.ok) throw new Error('Failed to initialize draft company');
          return r.json();
        });
      })
      .then((data) => {
        if (isCompanyProfileComplete(data)) {
          navigate('/company/profile', { replace: true });
          return;
        }
        setCompany({
          ...data,
          foundedDate: data.foundedDate || '2024-01-01',
          photoUrls: data.photoUrls || ['', '', ''],
          socialLinks: data.socialLinks || Array(5).fill(''),
        });
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleChange = (field: string, value: any) => {
    setCompany((prev: any) => ({ ...prev, [field]: value }));
  };

  const validation = validateCompanyProfile(company);
  const isSaveLocked = saving || !validation.isComplete;

  const handleSave = () => {
    if (!validation.isComplete) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);

    fetch(`${API_BASE}/${company.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(company),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to save company profile');
        navigate('/company/profile', { replace: true });
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => setSaving(false));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF8C42]" />
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 w-full max-w-5xl mx-auto relative overflow-x-hidden">
        {/* Header */}
        <div className="border-b border-gray-200 pb-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1 text-xs font-bold uppercase tracking-wider text-[#FF8C42]">
                {/* <Sparkles className="" /> */}
                {/* <span>Onboarding </span> */}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e]">
                Complete your company profile
              </h1>
              <p className="mt-1 text-gray-500 text-sm">
                All fields are required. Please provide your logo, company details, 3 photos, and contact links.
              </p>
            </div>
          </div>
        </div>




        {/* Form Sections */}
        <OverviewTab
          data={company}
          onChange={handleChange}
          onSave={handleSave}
          saving={saving}
          showToast={() => {}}
          hideSaveButton
        />

        <div className="mt-10 pt-8 border-t border-gray-200">
          <SocialLinksTab
            data={company}
            onChange={handleChange}
            onSave={handleSave}
            saving={saving}
            hideSaveButton
          />
        </div>

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10 pt-8 border-t border-gray-200">
          <div className="text-xs text-slate-500">

          </div>

          <button
            onClick={handleSave}
            disabled={isSaveLocked}
            className={`w-full sm:w-auto px-8 py-3 rounded-lg text-sm font-semibold transition-all min-w-[180px] shadow-sm ${
              isSaveLocked
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#FF8C42] hover:bg-[#e67d3a] text-white cursor-pointer'
            }`}
          >
            {saving ? 'Completing Profile...' : 'Complete Profile'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default CompanyOnboarding;