import { Outlet } from 'react-router-dom';
import TopBarCompany from './TopBarCompany';
import CompanySideBar from './CompanySideBar';
import { useState } from 'react';

function CompanyLayout() {
      const [isOpen, setIsOpen] = useState(false);

    return (
        <div className='text-gray-500 h-screen overflow-hidden text-sm font-sans flex'>
            <CompanySideBar isOpen={isOpen} setIsOpen={() => setIsOpen(!isOpen)} />
            <main className='w-full relative'>
                
                    <div className="absolute  border-4 border-global/40 -z-40 w-150 h-150 -right-5 bottom-[-22%] max-2xl:bottom-[-60%] bg-[#FFE8D4]  bottom -skew-y-30"></div>
                    <div className="absolute border-4 border-global/40 -z-50 w-150 h-150 right-0 translate-x-120 -translate-y-100 max-2xl:-translate-y-20 bottom-[-20%] bottom -skew-y-30"></div>

                <TopBarCompany onToggle={() => setIsOpen(!isOpen)} />
                <div className=" w-full h-full overflow-y-scroll">
                    <Outlet/>
                </div>
            </main>
        </div>
    );
}

export default CompanyLayout