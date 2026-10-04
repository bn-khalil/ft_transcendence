// @ts-nocheck
import { useEffect, useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import TopBarCompany from './TopBarCompany';
import CompanySideBar from './CompanySideBar';
import { isCompanyProfileComplete } from '../../Pages/Compnay_Pages/company-settings/constants';
import { getCompanyProfile } from '../../network/lib/company';
import useUserStore from '../../Pages/AuthPages/store';

function CompanyLayout() {
    let { pathname } = useLocation();
    let isPublic = pathname.startsWith('/company/profile/') && pathname !== '/company/profile';
    let [loading, setLoading] = useState(!isPublic);
    let [company, setCompany] = useState(null);

    useEffect(function() {
        if (!isPublic) {
            async function fetchCompany() {
                try {
                    let res = await getCompanyProfile();
                    let data = res?.data;
                    setCompany(data);
                    if (data?.isComplete || isCompanyProfileComplete(data)) {
                        useUserStore.getState().setUserValue('isComplete', true);
                    }
                } catch (error) {
                    console.error("Failed to fetch company profile:", error);
                } finally {
                    setLoading(false);
                }
            }

            fetchCompany();
        }
    }, [isPublic]);

    if (!isPublic) {
        if (loading) {
            return (
                <div className="min-h-screen bg-white flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF8C42]" />
                </div>
            );
        }
        let isComplete = Boolean(company?.isComplete || isCompanyProfileComplete(company));
        if (!isComplete) {
            return <Navigate to="/company/onboarding" replace />;
        }
    }

    return (
        <div className='text-gray-500 h-screen overflow-hidden text-sm font-sans flex'>
            <CompanySideBar/>
            <main className='flex-1 flex flex-col h-screen overflow-hidden relative w-full'>
                <div className="absolute border-4 border-global/40 -z-40 w-150 h-150 -right-5 bottom-[-22%] max-2xl:bottom-[-60%] bg-[#FFE8D4] bottom -skew-y-30"></div>
                <div className="absolute border-4 border-global/40 -z-50 w-150 h-150 right-0 translate-x-120 -translate-y-100 max-2xl:-translate-y-20 bottom-[-20%] bottom -skew-y-30"></div>

                <TopBarCompany/>
                <div className="flex-1 w-full overflow-y-auto">
                    <Outlet context={{ company, setCompany }} />
                </div>
            </main>
        </div>
    );
}

export default CompanyLayout;