// @ts-nocheck
import { useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import OverviewTab from "./overview/overview-tab";
import { SocialLinksTab } from "./social_links/social-links-tab";
import { validateCompanyProfile } from './constants';
import { updateCompanyProfile } from '../../../network/lib/company';


function CompanySettings() {
    const navigate = useNavigate();
    const { company: parentCompany = {}, setCompany: setParentCompany } = useOutletContext() || {};

    const [activeTab, setActiveTab] = useState('Overview');
    const [company, setCompany] = useState(parentCompany);
    const [saving, setSaving] = useState(false);
    const [showErrors, setShowErrors] = useState(false);

    const handleChange = (field, value) => setCompany(prev => ({ ...prev, [field]: value }));
    const { isComplete, errors } = validateCompanyProfile(company);

    async function handleSave() {
        setShowErrors(true);
        if (!isComplete) return;
        setSaving(true);
        try {
            const res = await updateCompanyProfile(company);
            if (res.status >= 200 && res.status < 300 && setParentCompany) {
                setParentCompany(company);
            }
            if (res.status >= 200 && res.status < 300) {
                navigate('/company/profile');
            }
        } catch (error) {
            console.error("Save failed:", error);
        } finally {
            setSaving(false);
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/', { replace: true });
    };

    return (
        <div className="max-w-5xl py-9 px-7">
            <div className="flex gap-4 sm:gap-8 mb-2 pb-3">
                {['Overview', 'Social Links'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={activeTab === tab ? 'text-[#1a1a2e] border-b-2 border-[#FF8C42] font-bold' : 'text-gray-500'}
                    >
                        {tab}
                    </button>
                ))}

            </div>

            {activeTab === 'Overview' ? (
                <OverviewTab data={company} onChange={handleChange} onSave={handleSave} onLogout={handleLogout} saving={saving} errors={showErrors ? errors : {}} />
            ) : (
                <SocialLinksTab data={company} onChange={handleChange} onSave={handleSave} onLogout={handleLogout} saving={saving} errors={showErrors ? errors : {}} />
            )}
        </div>
    );
}

export default CompanySettings;
