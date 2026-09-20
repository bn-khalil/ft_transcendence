//@ts-nocheck
import { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom"; 
import OverviewTab from "./overview-tab";
import { SocialLinksTab } from "./social-links-tab";
import { API_BASE } from './constants';

function CompanySettings({ companyId }) {
    let navigate = useNavigate();
    let getDataFromParent = useOutletContext() || {};
    let saveDataiget = getDataFromParent.company;
    let setnewData = getDataFromParent.setCompany;

    let [activeTab, setActiveTab] = useState('Overview'); 
    let [company, setCompany] = useState(saveDataiget);
    let [boolen_save, setbolean_save] = useState(false);

    function UpdateCompany() {
        setCompany(saveDataiget);
    }
    
    useEffect(UpdateCompany, [saveDataiget]);

    function Savehandle() {
        if (!company || !company.id) return;

        setbolean_save(true);
        fetch(`${API_BASE}/${company.id}`, { 
            method: 'PUT', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(company) 
        })
        .then(function (res) {
            return res.ok ? res.json() : null;
        })
        .then(function(savedData) {
            let updatedCompany = savedData || company;
            
            if (setnewData) {
                setnewData(updatedCompany); 
            }
            
            navigate('/company/profile'); 
        })
        .catch(function(error) {
            console.error("Save failed:", error);
        })
        .finally(function () {
            setbolean_save(false);
        });
    }

    function changehandle(exactfield, value) {
        let curent_data = { ...company };
        curent_data[exactfield] = value;
        setCompany(curent_data);
    }

    let tabvalue;

    if (activeTab === 'Overview') { 
        tabvalue = (
            <OverviewTab
                data={company}
                onChange={changehandle}
                onSave={Savehandle}
                saving={boolen_save}
            />
        );
    } else {
        tabvalue = (
            <SocialLinksTab
                data={company}
                onChange={changehandle}
                onSave={Savehandle}
                saving={boolen_save}
            />
        );
    }

    return (
        <div className="max-w-5xl py-7 px-7">
            <div className="flex gap-4 sm:gap-8 mb-6 sm:mb-8 pb-3">
                {
                    ['Overview', 'Social Links'].map(function(tabName) { 
                        
                        let buttonClass; 
                        if (activeTab === tabName) {
                            buttonClass = 'text-[#1a1a2e] border-b-2 border-[#FF8C42]';
                        } else {
                            buttonClass = 'text-gray-500';
                        }

                        return (
                            <button
                                key={tabName}
                                onClick={function() { setActiveTab(tabName); }}
                                className={buttonClass}
                            >
                                {tabName}
                            </button>
                        );
                    })
                }
            </div>

            {tabvalue}

        </div>
    );
}   

export default CompanySettings;