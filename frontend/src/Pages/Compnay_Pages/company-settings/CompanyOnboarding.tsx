import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';

export function CompanyOnboarding() {
  const navigate = useNavigate();
  const [company, setCompany] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/current`)
      .then((res) => {
        if (res.ok) {
          return res.json();
        }

        return fetch(`${API_BASE}/draft`, {
          method: 'POST',
        }).then((response) => response.json());
      })
      .then(setCompany)
      .catch(console.error);
  }, []);

  const handleChange = (field: string, value: any) => {
    setCompany((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  const isSaveLocked =
    saving ||
    !company.name?.trim() ||
    (company.photoUrls || []).filter(
      (photo: string) => photo?.trim?.()
    ).length !== 3;

  const handleSave = () => {
    if (!company.id || isSaveLocked) {
      return;
    }

    setSaving(true);

    fetch(`${API_BASE}/${company.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(company),
    })
      .then(() => navigate('/company/setting'))
      .catch(console.error)
      .finally(() => setSaving(false));
  };

  if (!company.id) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e] sm:text-3xl">
          Complete your company profile
        </h1>

        <p className="mb-6 text-sm text-gray-500">
          You need a company name and exactly 3 photos to finish onboarding.
        </p>

        <OverviewTab
          data={company}
          onChange={handleChange}
          onSave={handleSave}
          saving={saving}
          showToast={() => {}}
        />

        <div className="mt-10">
          <SocialLinksTab
            data={company}
            onChange={handleChange}
            onSave={handleSave}
            saving={saving}
          />
        </div>

        <div className="mt-10 flex justify-end border-t border-gray-200 pt-8">
          <button
            onClick={handleSave}
            disabled={isSaveLocked}
            className="min-w-[160px] rounded-lg bg-[#FF8C42] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#e67d3a] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Complete Profile'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default CompanyOnboarding;
