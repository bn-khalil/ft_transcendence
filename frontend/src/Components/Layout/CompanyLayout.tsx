import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import type { CompanyData } from '../../Pages/Compnay_Pages/company-settings/types';
import TopBarCompany from './TopBarCompany';
import CompanySideBar from './CompanySideBar';
import { isCompanyProfileComplete } from '../../Pages/Compnay_Pages/company-settings/constants';
import { getCompanyProfile } from '../../network/lib/company';
import useUserStore from '../../Pages/AuthPages/store';

function CompanyLayout() {
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

useEffect(() => {
  getCompanyProfile()
    .then((res) => {
      const data = res?.data;
      setCompany(data);
      if (data?.isComplete || isCompanyProfileComplete(data)) {
        useUserStore.getState().setUserValue('isComplete', true);
      }
    })
    .catch(() => setLoadError(true))
    .finally(() => setLoading(false));
}, []);


  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF8C42]" />
      </div>
    );
  }

  if (loadError || !company) {
    return <div role="alert" className="p-6">Could not load your company profile. <button onClick={() => window.location.reload()}>Try again</button></div>;
  }

  return (
    <div className="text-gray-500 h-screen overflow-hidden text-sm font-sans flex">
      <CompanySideBar isOpen={isOpen} setIsOpen={() => setIsOpen(false)} />
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative w-full">
        <div className="absolute  border border-global/20 -z-40 w-150 h-150 -right-5 bottom-[-22%] max-2xl:bottom-[-60%] bg-[#fffaf6]  bottom -skew-y-30"></div>
        <div className="absolute border border-global/20 -z-50 w-150 h-150 right-0 translate-x-120 -translate-y-100 max-2xl:-translate-y-20 bottom-[-20%] bottom -skew-y-30"></div>

        <TopBarCompany onToggle={() => setIsOpen(!isOpen)} />
        <div className="flex-1 w-full overflow-y-auto">
          <Outlet context={{ company, setCompany }} />
        </div>
      </main>
    </div>
  );
}

export default CompanyLayout;
