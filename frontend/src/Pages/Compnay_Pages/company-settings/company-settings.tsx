import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';

export function CompanySettings({ companyId }: { companyId?: string }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [company, setCompany] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(companyId ? `${API_BASE}/${companyId}` : `${API_BASE}/current`)
      .then((res) => (res.ok ? res.json() : {}))
      .then(setCompany)
      .catch(console.error);
  }, [companyId]);

  const handleSave = () => {
    if (!company.id) return;
    setSaving(true);
    
    fetch(`${API_BASE}/${company.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(company),
    })
      .then(() => navigate('/'))
      .catch(console.error)
      .finally(() => setSaving(false));
  };

  const handleChange = (field: string, value: any) => {
    setCompany((prev: any) => ({ ...prev, [field]: value }));
  };

  // if (!company.id) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-white max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold text-[#1a1a2e] mb-6">Settings</h1>
      
      <div className="flex gap-8 border-b border-gray-200 mb-8 pb-3">
        {['Overview', 'Social Links'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-sm font-semibold transition-colors ${
              activeTab === tab ? 'text-[#1a1a2e] border-b-2 border-[#FF8C42]' : 'text-gray-500'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' ? (
        <OverviewTab
          data={company}
          onChange={handleChange}
          onSave={handleSave}
          saving={saving}
          showToast={() => {}} 
        />
      ) : (
        <SocialLinksTab
          data={company}
          onChange={handleChange}
          onSave={handleSave}
          saving={saving}
        />
      )}
    </div>
  );
}

export default CompanySettings;