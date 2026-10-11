// @ts-nocheck
import { useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import axios from "axios";
import OverviewTab from "./overview/overview-tab";
import { SocialLinksTab } from "./social_links/social-links-tab";
import { API_BASE, validateCompanyProfile } from './constants';
import { motion, AnimatePresence } from 'framer-motion';


function CompanySettings() {
    const navigate = useNavigate();
    const { company: parentCompany = {}, setCompany: setParentCompany } = useOutletContext() || {};

    const [activeTab, setActiveTab] = useState('Overview');
    const [company, setCompany] = useState(parentCompany);
    const [saving, setSaving] = useState(false);
    const [showErrors, setShowErrors] = useState(false);

    const handleChange = (field, value) => setCompany(prev => ({ ...prev, [field]: value }));
    const { errors } = validateCompanyProfile(company);

    async function handleSave() {
        setSaving(true);
        try {
            const res = await axios.put(`${API_BASE}/${company.id}`, company);
            if (setParentCompany) setParentCompany(res.data || company);
            navigate('/company/profile');
        } catch (error) {
            console.error("Save failed:", error);
        }
        setSaving(false);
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
