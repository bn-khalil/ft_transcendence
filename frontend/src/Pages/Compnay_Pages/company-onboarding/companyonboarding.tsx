// @ts-nocheck
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { validateCompanyProfile } from '../company-settings/constants';
import { OverviewTab } from '../company-settings/overview/overview-tab';
import { SocialLinksTab } from '../company-settings/social_links/social-links-tab';
import { getCompanyProfile, updateCompanyProfile } from '../../../network/lib/company';
import useUserStore from '../../AuthPages/store';

function CompanyOnboarding() {
  const navigate = useNavigate();
  const setUserValue = useUserStore((state) => state.setUserValue);
  const [company, setCompany] = useState({});
  const [showErrors, setShowErrors] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    getCompanyProfile()
      .then(({ data }) => setCompany(data))
      .catch(() => setSaveError('Could not load your company profile. Please sign in again.'));
  }, []);
  const { isComplete, errors } = validateCompanyProfile(company);
  const change = (field, value) => setCompany({ ...company, [field]: value });

  async function handleSave() {
    setShowErrors(true);
    if (!isComplete) return;

    try {
      const response = await updateCompanyProfile(company);
      if (response.status >= 200 && response.status < 300) {
        setUserValue('isComplete', true);
        navigate('/company/profile', { replace: true });
      }
    } catch {
      setSaveError('Could not save your company profile.');
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto font-sans">
      <h1 className="text-3xl font-bold mb-6">Complete Profile</h1>
      {saveError && <p className="mb-4 text-red-600">{saveError}</p>}
      <OverviewTab data={company} onChange={change} hideSaveButton errors={showErrors ? errors : {}} />
      <hr className="border-t border-[#FF8C48] my-5" />
      <SocialLinksTab data={company} onChange={change} hideSaveButton errors={showErrors ? errors : {}} />
      <button onClick={handleSave} className="px-6 py-2 rounded text-white bg-[#FF8C42]">
        Complete Profile
      </button>
    </div>
  );
}

export default CompanyOnboarding;