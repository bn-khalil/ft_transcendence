import { HelpCircle, Settings, X } from 'lucide-react';
import { sidebarItems } from '../../constants/NavItems';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Logo from '../Common/Logo';
import useUserStore from '../../Pages/AuthPages/userStore';
import { BACK_URL } from '../../Pages/AuthPages/global';
import { useChat } from '../../context/ChatProvider';

function Sidebar({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: any }) {
  const user = useUserStore((state) => state.user)
  const { hasUnreadMessages } = useChat() as any;
  const navigate = useNavigate();

  return (
    <div
      className={`
        w-64 h-full bg-white border-r border-gray-300 flex flex-col justify-between relative overflow-hidden transition-all duration-200
            ${isOpen ? 'max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50' : 'max-lg:hidden'}`}
    >

      <div className="z-50 bg-global/5 h-full">
        <div className="px-3 py-6">
          <div className="px-3 flex items-center justify-between">
            <Logo className="text-black" />

            <button type="button" onClick={setIsOpen} className="lg:hidden p-1">
              <X className='w-6 h-6' />
            </button>
          </div>
          <nav className="space-y-2 mt-8">
            {
              sidebarItems.map((ele) =>
                <NavLink
                  key={ele.name}
                  to={ele.url}
                  className={({ isActive }) =>
                    `flex px-3 text-[13px] tracking-wider items-center gap-4 py-2.5 hover:bg-global/10 hover:text-global transition-all ease-out ${isActive ? "bg-global/10 border-l-3 border-global text-global font-semibold" : "text-slate-600 border-l-3 border-global/2"
                    }`
                  }
                >
                  {ele.icon}
                  <span>{ele.name}</span>
                  {ele.url === "/@me/chats" && hasUnreadMessages && (
                    <span
                        role="img"
                        aria-label="Unread messages"
                        title="Unread messages"
                        className="ml-auto h-2.5 w-2.5 shrink-0 rounded-full bg-orange-500"
                    />
                  )}
                </NavLink>
              )
            }
          </nav>
        </div>
        <hr className="border-gray-300" />

        <div className="space-y-1 mt-3 p-3">
          <p className="px-3 text-md font-medium text-gray-500 uppercase mb-5">
            SETTINGS
          </p>
          <Link
            to="/settings"
            className="flex p-3 text-[12px] items-center hover:bg-global/10 hover:text-global gap-3 py-2.5 text-sm transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </Link>
          <Link
            to="/help-center"
            className="flex p-3 text-[12px] items-center hover:bg-global/10 hover:text-global gap-3 py-2.5 text-sm transition-colors"
          >
            <HelpCircle className="w-5 h-5 hover:bg-global/10 hover:text-global" />
            <span>Help Center</span>
          </Link>
        </div>
      </div>

      <div className="p-4 border-t border-global/15 bg-global/10 flex items-center gap-3 z-50 curosr-pointer">
        <img
          src={!user.image ? '../public/profile.jpeg' : `${BACK_URL}/public/${user.image}`}
          className="w-10 h-10 rounded-full object-cover border border-white cursor-pointer"
          onClick={()=> navigate(`/@me/profile`)}
        />
        <div className="overflow-hidden text-gray-700">
          <h4 className="text-sm font-bold capitalize tracking-widest">{user.username}  </h4>
          <p className="text-[9px] text-gray-700 truncate">{user.email}</p>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;