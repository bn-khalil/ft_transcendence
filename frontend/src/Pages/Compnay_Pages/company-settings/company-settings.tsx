// @ts-nocheck
import { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom"; 
import OverviewTab from "./overview/overview-tab";
import { SocialLinksTab } from "./social_links/social-links-tab";
import { API_BASE, validateCompanyProfile } from './constants';

function CompanySettings() {
    let navigate = useNavigate();
    
    let context = useOutletContext() || {};
    let parentCompany = context.company;
    let setParentCompany = context.setCompany;

    let [activeTab, setActiveTab] = useState('Overview'); 
    let [company, setCompany] = useState(parentCompany || {});
    let [saving, setSaving] = useState(false);
    let [showErrors, setShowErrors] = useState(false);

    useEffect(function() {
        if (parentCompany) {
            setCompany({
                ...parentCompany,
                employees: parentCompany.employees || '1 - 50',
                industry: parentCompany.industry || 'Technology',
            });
        }
    }, [parentCompany]);

    function handleChange(field, value) {
        setCompany(function(prev) {
            return { ...prev, [field]: value };
        });
    }

    let { isComplete, errors } = validateCompanyProfile(company);

    async function handleSave() {
        if (!company.id) return;
        if (!isComplete) {
            setShowErrors(true);
            return;
        }

        setSaving(true);

        try {
            let res = await fetch(`${API_BASE}/${company.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(company),
            });
            
            let savedData = res.ok ? await res.json() : null;
            
            if (setParentCompany) {
                setParentCompany(savedData || company); 
            }
            navigate('/company/profile'); 
            
        } catch (error) {
            console.error("Save failed:", error);
        }
        
        setSaving(false);
    }

    function handleLogout() {
        localStorage.removeItem('token');
        navigate('/', { replace: true });
    }

    let activeErrors = showErrors ? errors : {};

    return (
        <div className="max-w-5xl py-7 px-7">
            
            <div className="flex gap-4 sm:gap-8 mb-2 pb-3">
                {['Overview', 'Social Links'].map(function(tabName) { 
                    let isSelected = activeTab === tabName;
                    return (
                        <button
                            key={tabName}
                            onClick={function() { setActiveTab(tabName); }}
                            className={isSelected ? 'text-[#1a1a2e] border-b-2 border-[#FF8C42] font-bold' : 'text-gray-500'}
                        >
                            {tabName}
                        </button>
                    );
                })}
            </div>

            {activeTab === 'Overview' ? (
                <OverviewTab data={company} onChange={handleChange} onSave={handleSave} onLogout={handleLogout} saving={saving} errors={activeErrors} />
            ) : (
                <SocialLinksTab data={company} onChange={handleChange} onSave={handleSave} onLogout={handleLogout} saving={saving} errors={activeErrors} />
            )}

        </div>
    );
}   

export default CompanySettings;
