//@ts-nocheck
import { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom"; 
import OverviewTab from "./overview-tab";
import { SocialLinksTab } from "./social-links-tab";
import { API_BASE } from './constants'; // Added missing import

function CompanySettings({ companyId }) { // Capitalized component name
    let navigate = useNavigate();
    let getDataFromParent = useOutletContext() || {};
    let saveDataiget = getDataFromParent.company;
    let setnewData = getDataFromParent.setCompany;

    // Renamed to activeTab to avoid collision with the map loop
    let [activeTab, setActiveTab] = useState('Overview'); 
    let [company, setCompany] = useState(saveDataiget); // Fixed naming
    let [boolen_save, setbolean_save] = useState(false);

    function UpdateCompany() {
        setCompany(saveDataiget); // Fixed typo
    }
    
    useEffect(UpdateCompany, [saveDataiget]);

    function Savehandle() {
        if (!company || !company.id) return; // Safety guard back in place

        setbolean_save(true);
        fetch(`${API_BASE}/${company.id}`, { 
            method: 'PUT', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(company) 
        })
        .then(function (res) {
            return res.ok ? res.json() : null;
        })
        .catch(function(error) {
            console.error("Save failed:", error); // Safety net back in place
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

    if (activeTab === 'Overview') { // Fixed typo and capitalization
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
        ); // Fixed typo tabbalue
    }

    return (
        <div className="max-w-5xl">
            <div className="flex gap-4 sm:gap-8 mb-6 sm:mb-8 pb-3">
                <h4>tfo 3la project dzooob</h4>
                {
                    // Fixed the double parenthesis syntax error
                    ['Overview', 'Social Links'].map(function(tabName) { 
                        
                        let buttonClass; 
                        if (activeTab === tabName) {
                            buttonClass = 'text-[#1a1a2e] border-b-2 border-[#FF8C42]';
                        } else {
                            buttonClass = 'text-gray-500';
                        }

                        // The parenthesis MUST touch the return keyword!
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

            <div>
                <h4>full stack dev f 4 mois hada ra lhwa hada</h4>
            </div>
        </div>
    );
}   

export default CompanySettings;