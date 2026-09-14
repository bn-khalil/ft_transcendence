import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from './constants';
import { OverviewTab } from './overview-tab';
import { SocialLinksTab } from './social-links-tab';

export function CompanySettings({ companyId }: { companyId?: string }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [company, setCompany] = useState<any>({});

  useEffect(() => {
    fetch(companyId ? `${API_BASE}/${companyId}` : `${API_BASE}/current`)
      .then((res) => (res.ok ? res.json() : {}))
      .then(setCompany)
      .catch(console.error);
  }, [companyId]);

  const handleSave = () => {

    fetch(`${API_BASE}/${company.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(company),
    })
      .then((res) => {
        return res.json();
      })
      .then((data) => {
        if (data) setCompany(data);
        navigate('/company/profile');
      })
  };

  const handleChange = (field: string, value: any) => {
    setCompany((prev: any) => ({ ...prev, [field]: value }));
  };
  //bg-white
  return (
    
    //mx-auto  
    //px-number how far the content  from left
    //py-number how far the content from top
    //max-w-5xl controler the size of the content when i zoom out in the browser
    <div className="max-w-4xl  px-7 py-7">
      <div className="flex gap-8 border-b border-gray-200 mb-6 pb-6">
        {['Overview', 'Social Links', 'khasni nzid lmembers'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-sm font-semibold transition-colors ${activeTab === tab ? 'text-[#1a1a2e] border-b-2 border-[#FF8C42]' : 'text-gray-500'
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
        />
      ) : (
        <SocialLinksTab
          data={company}
          onChange={handleChange}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default CompanySettings;