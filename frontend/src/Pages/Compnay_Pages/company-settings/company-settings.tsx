// @ts-nocheck
import { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom"; 
import OverviewTab from "./overview/overview-tab";
import { SocialLinksTab } from "./social_links/social-links-tab";
import { API_BASE, validateCompanyProfile } from './constants';

function CompanySettings() {
    const navigate = useNavigate();
    const { company: parentCompany, setCompany: setParentCompany } = useOutletContext();

    const [activeTab, setActiveTab] = useState('Overview'); 
    const [company, setCompany] = useState(parentCompany || {});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (parentCompany) setCompany({ ...parentCompany });
    }, [parentCompany]);

    const { isComplete, errors } = validateCompanyProfile(company);

    async function handleSave() {
        if (!company.id || !isComplete) return;
        setSaving(true);

        const res = await fetch(`${API_BASE}/${company.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(company),
        });
        
        const savedData = res.ok ? await res.json() : null;
        if (setParentCompany) setParentCompany(savedData || company); 
        
        navigate('/company/profile'); 
    }

    return (
        <div className="max-w-5xl py-7 px-7">
            <div className="flex gap-4 sm:gap-8 mb-2 pb-3">
                {['Overview', 'Social Links'].map((tabName) => (
                    <button
                        key={tabName}
                        onClick={() => setActiveTab(tabName)}
                        className={activeTab === tabName ? 'text-[#1a1a2e] border-b-2 border-[#FF8C42] font-bold' : 'text-gray-500'}
                    >
                        {tabName}
                    </button>
                ))}
            </div>

            {activeTab === 'Overview' ? (
                <OverviewTab data={company} onChange={(field, value) => setCompany({ ...company, [field]: value })} onSave={handleSave} onLogout={() => { localStorage.removeItem('token'); navigate('/', { replace: true }); }} saving={saving} errors={errors} />
            ) : (
                <SocialLinksTab data={company} onChange={(field, value) => setCompany({ ...company, [field]: value })} onSave={handleSave} onLogout={() => { localStorage.removeItem('token'); navigate('/', { replace: true }); }} saving={saving} errors={errors} />
            )}
        </div>
    );
}   

export default CompanySettings;
