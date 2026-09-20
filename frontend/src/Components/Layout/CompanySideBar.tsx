import { HelpCircle, Settings } from 'lucide-react'
import { sidebarItemsCompany } from '../../constants/NavItems';
import { Link } from 'react-router-dom';
import Logo from '../Common/Logo';
import useDataStore from '../../Pages/AuthPages/store';

function CompanySideBar() {
    const user = useDataStore((state) => state);

    return (
        <div className="hidden md:flex w-64 shrink-0 bg-global/5 h-full border-r border-gray-300 flex-col justify-between relative overflow-hidden">
        <div className="absolute max-md:hidden border-4 border-global/40 z-50 w-150 h-150 -right-5 bottom-[-22%] max-2xl:bottom-[-60%] bg-[#FFE8D4]  bottom -skew-y-30"></div>
        <div className="absolute max-md:hidden border-4 border-global/40 z-40 w-150 h-150 right-0 translate-x-120 -translate-y-100 max-2xl:-translate-y-20 bottom-[-20%] bottom -skew-y-30"></div>
        <div className='z-50'>
            <div className="px-3 py-6">
                <div className="px-3">
                    <Logo className='text-black'/>
                </div>
                <nav className="space-y-1 mt-8">
                    {
                        sidebarItemsCompany.map((ele)=>(
                            <Link to={`${ele.url}`} className="flex px-3 text-[13px] hover:bg-global/10 hover:text-global items-center gap-4 py-2.5 transition-colors">
                                {ele.icon}
                                <span>{ele.name}</span>
                            </Link>
                        ))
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