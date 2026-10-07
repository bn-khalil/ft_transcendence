// @ts-nocheck
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, validateCompanyProfile } from '../company-settings/constants';
import { OverviewTab } from '../company-settings/overview/overview-tab';
import { SocialLinksTab } from '../company-settings/social_links/social-links-tab';
import { getCompanyProfile } from '../../../network/lib/company';
import useUserStore from '../../AuthPages/store';

function CompanyOnboarding() {
  const navigate = useNavigate();
  const setUserValue = useUserStore((state) => state.setUserValue);
  const [company, setCompany] = useState({});

  useEffect(() => {
    getCompanyProfile().then((res) => setCompany(res.data));
  }, []);

  const { isComplete, errors } = validateCompanyProfile(company);

  async function handleSave() {
    if (!isComplete) return;

    const method = company.id ? 'PUT' : 'POST';
    const url = company.id ? `${API_BASE}/${company.id}` : API_BASE;

    const saveRes = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(company),
    });

    if (saveRes.ok) {
      setUserValue('isComplete', true);
      navigate('/company/profile', { replace: true });
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto font-sans">
      <h1 className="text-2xl font-bold mb-6">Complete Profile</h1>

      <OverviewTab data={company} onChange={(field, value) => setCompany({ ...company, [field]: value })} hideSaveButton errors={errors} />
      <hr className="border-t border-[#FF8C48] my-5" />
      <SocialLinksTab data={company} onChange={(field, value) => setCompany({ ...company, [field]: value })} hideSaveButton errors={errors} />

      <div className="mt-6 flex items-center gap-4">
        <button type="button" onClick={() => navigate('/accounts/login')} className="px-6 py-2 rounded text-gray-700 border border-gray-300">
          Back to Login
        </button>
        <button onClick={handleSave} className="px-6 py-2 rounded text-white bg-[#FF8C42]">
          Complete Profile
        </button>
      </div>
    </div>
  );
}

export default CompanyOnboarding;
