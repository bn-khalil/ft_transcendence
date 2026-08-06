import React, { useEffect, useState } from 'react';
import { API_BASE } from '../config';
import { Sidebar } from '../components/layout/Sidebar';
import { TopBar } from '../components/layout/TopBar';
import { Toast } from '../components/ui/Toast';
import { OverviewTab } from '../features/company/OverviewTab';
import { SocialLinksTab } from '../features/company/SocialLinksTab';
import { TeamTab } from '../features/company/TeamTab';

const initialCompanyState = {
  name: '', description: '', logoUrl: null, url: '', bio: '', companyOffers: '', 
  companyTeam: '', socialLinks: ['', '', '', '', ''], photoUrls: [], industry: '', 
  employees: '', foundedDate: null
};

type CompanySettingsProps = {
  companyId?: string | number;
  user?: any;
};

const CompanySettings: React.FC<CompanySettingsProps> = ({ companyId, user }) => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [company, setCompany] = useState<any>(initialCompanyState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message: string, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const tabs = ['Overview', 'Social Links', 'Team'];

  useEffect(() => {
    if (!companyId) return;
    const loadCompany = async () => {
      try {
        const res = await fetch(`${API_BASE}/${companyId}`);
        if (!res.ok) throw new Error('Failed to fetch company');
        const data = await res.json();
        setCompany((prev: any) => ({ ...prev, ...data }));
      } catch (err: any) {
        console.warn('Failed to load real data, continuing with empty state:', err.message);
      } finally { setLoading(false); }
    };
    loadCompany();
  }, [companyId]);

  const handleFieldChange = (field: string, value: any) => setCompany((prev: any) => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    const cleanSocialLinks = (company.socialLinks || []).filter((link: string) => link != null && link.trim() !== '');

    try {
      const updateDto = {
        name: company.name, description: company.description, logoUrl: company.logoUrl,
        bio: company.bio, url: company.url?.trim() ? company.url : null, 
        companyOffers: company.companyOffers, companyTeam: company.companyTeam, 
        photoUrls: company.photoUrls, industry: company.industry, employees: company.employees, 
        foundedDate: company.foundedDate, socialLinks: cleanSocialLinks
      };

      const res = await fetch(`${API_BASE}/${companyId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updateDto),
      });

      if (!res.ok) throw new Error(await res.text() || 'Update failed');
      const data = await res.json();
      setCompany((prev: any) => ({ ...prev, ...data }));
      showToast('Changes saved successfully!', 'success');
    } catch (err: any) {
      setError(err.message);
      showToast(`Failed to save: ${err.message}`, 'error');
    } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <Sidebar user={user} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <div className="lg:ml-64 min-h-screen flex flex-col transition-all duration-300">
        <TopBar company={company} loading={loading} onOpenSidebar={() => setIsSidebarOpen(true)} />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 w-full max-w-5xl mx-auto relative overflow-x-hidden">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e] mb-6">Settings</h1>
          
          <div className="flex gap-6 sm:gap-8 border-b border-gray-200 mb-6 sm:mb-8 overflow-x-auto whitespace-nowrap [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {tabs.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === tab ? 'text-[#1a1a2e] border-[#FF8C42]' : 'text-gray-500 border-transparent hover:text-gray-700'}`}>
                {tab}
              </button>
            ))}
          </div>

          {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>}
          
          {loading ? (
            <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-[#FF8C42] border-t-transparent rounded-full animate-spin"></div></div>
          ) : (
            <>
              {activeTab === 'Overview' && <OverviewTab data={company} onChange={handleFieldChange} onSave={handleSave} saving={saving} showToast={showToast} />}
              {activeTab === 'Social Links' && <SocialLinksTab data={company} onChange={handleFieldChange} onSave={handleSave} saving={saving} />}
              {activeTab === 'Team' && <TeamTab companyId={company.id} showToast={showToast} />}
            </>
          )}
        </main>
      </div>
      <Toast show={toast.show} message={toast.message} type={toast.type} />
    </div>
  );
};

export default CompanySettings;
