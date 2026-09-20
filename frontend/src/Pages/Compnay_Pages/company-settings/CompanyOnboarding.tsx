// @ts-nocheck
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, validateCompanyProfile, isCompanyProfileComplete } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';

export function CompanyOnboarding() {
  const navigate = useNavigate();
  const [company, setCompany] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState(null);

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
      .catch((err) => {
        console.error('Failed to load company:', err);
        setErrorMessage('Failed to load company profile: ' + (err.message || err));
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleChange = (field, value) => {
    setCompany((prev) => ({ ...prev, [field]: value }));
  };

  const validation = validateCompanyProfile(company);
  const isSaveLocked = saving || !validation.isComplete;

  const handleSave = async () => {
    setErrorMessage(null);

    if (!validation.isComplete) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);

    try {
      let companyId = company.id;

      // Auto-recover company ID if it wasn't loaded
      if (!companyId) {
        const currentRes = await fetch(`${API_BASE}/current`);
        if (currentRes.ok) {
          const currentData = await currentRes.json();
          if (currentData?.id) {
            companyId = currentData.id;
            setCompany((prev) => ({ ...prev, id: companyId }));
          }
        }

        if (!companyId) {
          const draftRes = await fetch(`${API_BASE}/draft`, { method: 'POST' });
          if (draftRes.ok) {
            const draftData = await draftRes.json();
            if (draftData?.id) {
              companyId = draftData.id;
              setCompany((prev) => ({ ...prev, id: companyId }));
            }
          }
        }
      }

      if (!companyId) {
        throw new Error('Failed to fetch company ID. Please check your connection.');
      }

      const res = await fetch(`${API_BASE}/${companyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...company, id: companyId }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || `Failed to fetch (Status: ${res.status})`);
      }

      navigate('/company/profile', { replace: true });
    } catch (err) {
      console.error('Save error:', err);
      setErrorMessage(err.message || 'Failed to fetch: Something went wrong.');
    } finally {
      setSaving(false);
    }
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

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-start gap-2">
            <span className="font-bold">Error:</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form Sections */}
        <OverviewTab
          data={company}
          onChange={handleChange}
          onSave={handleSave}
          saving={saving}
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
        <div className="flex justify-end gap-4 mt-10 pt-8 pb-16 sm:pb-20 border-t border-gray-200">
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