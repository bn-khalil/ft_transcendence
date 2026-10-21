import { HelpCircle, Settings, X } from 'lucide-react'
import { sidebarItemsCompany } from '../../constants/NavItems';
import { Link, NavLink } from 'react-router-dom';
import Logo from '../Common/Logo';
import useDataStore from '../../Pages/AuthPages/store';
import { useState } from 'react';

function CompanySideBar({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen:any }) {
    const user = useDataStore((state) => state);

    
    return (
    <div
      className={`
        w-64 bg-global/5 h-full border-r border-gray-300 flex flex-col justify-between relative overflow-hidden transition-all duration-200
            ${isOpen ? 'max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:bg-white' : 'max-lg:hidden'}`}
    >
      <div className="absolute max-md:hidden border-4 border-global/40 z-50 w-150 h-150 -right-5 bottom-[-22%] max-2xl:bottom-[-60%] bg-[#FFE8D4] -skew-y-30"></div>
      <div className="absolute max-md:hidden border-4 border-global/40 z-40 w-150 h-150 right-0 translate-x-120 -translate-y-100 max-2xl:-translate-y-20 bottom-[-20%] -skew-y-30"></div>
        <div className='z-50'>
            <div className="px-3 py-6">
            <div className="px-3 flex items-center justify-between">
                <Logo className="text-black" />

                <button type="button" onClick={setIsOpen} className="lg:hidden p-1">
                    <X className='w-6 h-6'/>
                </button>
            </div>
                <nav className="space-y-1 mt-8">
                    {
                        sidebarItemsCompany.map((ele)=>
                                <NavLink
                                    key={ele.name}
                                    to={ele.url}
                                    className={({ isActive }) =>
                                        `flex px-3 text-[13px] tracking-wider items-center gap-4 py-2.5 hover:bg-global/10 hover:text-global transition-all ease-out ${
                                        isActive ? "bg-global/10 border-l-3 border-global text-global font-semibold" : "text-slate-600 border-l-3 border-global/2"
                                        }`
                                    }
                                >
                                    {ele.icon}
                                    <span>{ele.name}</span>
                                </NavLink>
                            )
                        
                    }
                </nav>
            </div>
            <hr className=" border-gray-300" />

            <div className="space-y-1 mt-3 p-3">
                <p className=" px-3 text-md font-medium text-gray-500 uppercase mb-5">
                    SETTINGS
                </p>
                <Link to="/company/settings" className="flex p-3 text-[12px] items-center hover:bg-global/10 hover:text-global gap-3 py-2.5 text-sm transition-colors">
                    <Settings className="w-5 h-5 " />
                    <span>Settings</span>
                </Link>
                <Link to="/company/help-center" className="flex p-3 text-[12px] items-center hover:bg-global/10 hover:text-global gap-3 py-2.5 text-sm transition-colors">
                    <HelpCircle className="w-5 h-5 hover:bg-global/10 hover:text-global" />
                    <span>Help Center</span>
                </Link>
            </div>
        </div>

        <div className="p-4 border-t border-gray-300 flex items-center gap-3 z-50">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
            alt="Jake Gyll"
            className="w-9 h-9 rounded-full object-cover"
          />
            <div className="overflow-hidden text-gray-700">
                <h4 className="text-sm font-bold">{user.username} </h4>
                <p className="text-[9px] text-gray-700 truncate">{user.email}</p>
          </div>
        </div>
      </div>
    );
}

export default CompanySideBar;