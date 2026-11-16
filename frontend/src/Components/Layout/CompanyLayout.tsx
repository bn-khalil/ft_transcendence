import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import TopBarCompany from './TopBarCompany';
import CompanySideBar from './CompanySideBar';

function CompanyLayout() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="text-gray-500 h-screen overflow-hidden text-sm font-sans flex">
      <CompanySideBar isOpen={isOpen} setIsOpen={() => setIsOpen(false)} />
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative w-full">
        <div className="absolute  border border-global/20 -z-40 w-150 h-150 -right-5 bottom-[-22%] max-2xl:bottom-[-60%] bg-[#fffaf6]  bottom -skew-y-30"></div>
        <div className="absolute border border-global/20 -z-50 w-150 h-150 right-0 translate-x-120 -translate-y-100 max-2xl:-translate-y-20 bottom-[-20%] bottom -skew-y-30"></div>

        <TopBarCompany onToggle={() => setIsOpen(!isOpen)} />
        <div className="flex-1 w-full overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default CompanyLayout;
