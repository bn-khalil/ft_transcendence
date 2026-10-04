// @ts-nocheck
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, validateCompanyProfile, isCompanyProfileComplete } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';
import { getCompanyProfile } from '../../../network/lib/company';
import useUserStore from '../../AuthPages/store';

function CompanyOnboarding() {
  let navigate = useNavigate();
  let setUserValue = useUserStore((state) => state.setUserValue);
  let [company, setCompany] = useState({});
  let [saving, setSaving] = useState(false);
  let [loading, setLoading] = useState(true);

  useEffect(function() {
    async function loadData() {
      try {
        let res = await getCompanyProfile();
        let data = res?.data || {};

        setCompany({
          ...data,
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

  async function handleSave() {
    setSaving(true);
    try {
      let id = company.id;

      if (!id) {
        try {
          let res = await getCompanyProfile();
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


  let isSaveLocked = saving || !validateCompanyProfile(company).isComplete;

  return (
    <div className="p-6 max-w-3xl mx-auto font-sans">
      <h1 className="text-2xl font-bold mb-6">Complete Profile</h1>

      <OverviewTab data={company} onChange={handleChange} hideSaveButton />
      <h1 className="border-b-1 border-[#FF8C48] py-3 mb-5"></h1>

      <SocialLinksTab data={company} onChange={handleChange} hideSaveButton />

      <button
        onClick={handleSave}
        disabled={isSaveLocked}
        className="mt-6 px-6 py-2 rounded text-white bg-[#FF8C42] disabled:bg-gray-400"
      >
        {saving ? 'Saving...' : 'Complete Profile'}
      </button>
    </div>
  );
}

export default CompanyOnboarding;