// @ts-nocheck
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, validateCompanyProfile } from '../company-settings/constants';
import { OverviewTab } from '../company-settings/overview/overview-tab';
import { SocialLinksTab } from '../company-settings/social_links/social-links-tab';
import { getCompanyProfile } from '../../../network/lib/company';
import useUserStore from '../../AuthPages/store';

function CompanyOnboarding() {
  let navigate = useNavigate();
  let setUserValue = useUserStore((state) => state.setUserValue);
  let [company, setCompany] = useState({});
  let [saving, setSaving] = useState(false);
  let [loading, setLoading] = useState(true);
  let [showErrors, setShowErrors] = useState(false);

  useEffect(function() {
    async function loadData() {
      try {
        let res = await getCompanyProfile();
        let data = res?.data || {};

        setCompany({
          ...data,
          employees: data?.employees || '1 - 50',
          industry: data?.industry || 'Technology',
          foundedDate: data?.foundedDate || '2024-01-01',
          photoUrls: (data?.photoUrls && data.photoUrls.length === 3) ? data.photoUrls : ['', '', ''],
          socialLinks: (data?.socialLinks && data.socialLinks.length === 5) ? data.socialLinks : ['', '', '', '', ''],
        });
      } catch (err) {
        console.error("Failed to load company profile:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  function handleChange(field, value) {
    setCompany(function(prev) {
      return { ...prev, [field]: value };
    });
  }

  const { isComplete, errors } = validateCompanyProfile(company);

  async function handleSave() {
    if (!isComplete) {
      setShowErrors(true);
      return;
    }

    setSaving(true);
    try {
      let id = company.id;

      if (!id) {
        try {
          const res = await getCompanyProfile();
          id = res?.data?.id;
        } catch (e) {}
      }

      let saveRes;
      if (id) {
        saveRes = await fetch(`${API_BASE}/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...company, id }),
        });
      } else {
        saveRes = await fetch(`${API_BASE}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(company),
        });
      }

      if (saveRes && saveRes.ok) {
        setUserValue('isComplete', true);
        navigate('/company/profile', { replace: true });
      } else {
        console.error("Failed to save company:", saveRes);
      }
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF8C42]" />
      </div>
    );
  }

  const activeErrors = showErrors ? errors : {};

  return (
    <div className="p-6 max-w-3xl mx-auto font-sans">
      <h1 className="text-2xl font-bold mb-6">Complete Profile</h1>

      <OverviewTab data={company} onChange={handleChange} hideSaveButton errors={activeErrors} />
      <h1 className="border-b-1 border-[#FF8C48] py-3 mb-5"></h1>

      <SocialLinksTab data={company} onChange={handleChange} hideSaveButton errors={activeErrors} />

      <div className="mt-6 flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/accounts/login')}
          className="px-6 py-2 rounded text-gray-700 border border-gray-300 hover:bg-gray-100"
        >
         Back to  Login
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 rounded text-white bg-[#FF8C42] hover:bg-[#e67d3a] disabled:bg-gray-400"
        >
          {saving ? 'Saving...' : 'Complete Profile'}
        </button>
      </div>
    </div>
  );
}

export default CompanyOnboarding;
