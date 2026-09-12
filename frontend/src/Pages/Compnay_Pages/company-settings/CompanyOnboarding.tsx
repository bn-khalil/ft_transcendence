import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';

// This page only renders for first-time companies (see CompanyGuard).
export function CompanyOnboarding() {
  const navigate = useNavigate();
  const [company, setCompany] = useState<any>({});
  const [saving, setSaving] = useState(false);

  // Reuse an unfinished draft when one exists; otherwise create the first draft.
  useEffect(() => {
    fetch(`${API_BASE}/current`)
      .then((res) => {
        if (res.ok) return res.json();
        // Fallback to creating a draft if 'current' fails
        return fetch(`${API_BASE}/draft`, { method: "POST" }).then((r) => r.json());
      })
      .then(setCompany)
      .catch(console.error);
  }, []);

  const handleChange = (field: string, value: any) => {
    setCompany((prev: any) => ({ ...prev, [field]: value }));
  };

  // Safely check name and photos since initial state is empty
  const isSaveLocked =
    saving || !company.name?.trim() || (company.photoUrls || []).filter((p: string) => p?.trim?.()).length !== 3;

  const handleSave = () => {
    if (!company.id || isSaveLocked) return;
    setSaving(true);

    fetch(`${API_BASE}/${company.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(company),
    })
      .then(() => navigate('/company/setting'))
      .catch(console.error)
      .finally(() => setSaving(false));
  };

  if (!company.id) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 w-full max-w-5xl mx-auto relative overflow-x-hidden">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e] mb-6">Complete your company profile</h1>
        <p className="mb-6 text-gray-500 text-sm">
          You need a company name and exactly 3 photos to finish onboarding.
        </p>

        <OverviewTab
          data={company}
          onChange={handleChange}
          onSave={handleSave}
          saving={saving}
          showToast={() => {}} 
          hideSaveButton
        />
        <div className="mt-10">
          <SocialLinksTab
            data={company}
            onChange={handleChange}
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
      </main>
    </div>
  );
}

export default CompanyOnboarding;