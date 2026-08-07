import { useNavigate } from 'react-router-dom';
import type { FC } from 'react';
import { Icon } from './icons';
import { DEFAULT_LOGO, NAV_ITEMS } from './constants';
import type { SidebarItemProps, SidebarProps, TopBarProps } from './types';

function Logo({ className }: { className: string }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-1 cursor-pointer" onClick={() => navigate('/')}>
      <div className="w-8 h-8 max-md:w-6 max-md:h-6 bg-[#FF8C42] rounded-lg max-md:rounded-md flex items-center justify-center">
        <span className="text-white font-bold text-lg">H</span>
      </div>
      <span className={`${className} font-bold text-2xl max-md:text-sm`}>irePath</span>
    </div>
  );
}

const SidebarItem: FC<SidebarItemProps> = ({ icon: IconComp, label, active, badge, onClick }) => (
  <div
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${
      active ? 'bg-[#FFECDC] text-[#FF8C42] font-medium' : 'text-gray-500 hover:bg-gray-100'
    }`}
  >
    <IconComp />
    <span className="flex-1 text-sm">{label}</span>
    {badge ? (
      <span className="bg-[#FF8C42] text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
        {badge}
      </span>
    ) : null}
  </div>
);

export const Sidebar: FC<SidebarProps> = ({ user, isOpen, onClose }) => (
  <>
    {isOpen && (
      <div
        className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-20 lg:hidden transition-opacity"
        onClick={onClose}
      />
    )}

    <aside
      className={`w-64 bg-[#FFFBF7] border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0 z-30 transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div className="p-6 flex items-center justify-between">
        <Logo className="text-[#1a1a2e]" />
        <button className="lg:hidden text-gray-500 hover:text-gray-800" onClick={onClose}>
          <Icon.X />
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <SidebarItem
            key={item.label}
            icon={Icon[item.icon]}
            label={item.label}
            badge={'badge' in item ? item.badge : undefined}
          />
        ))}

        <div className="pt-6 pb-2 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Settings
        </div>
        <SidebarItem icon={Icon.Settings} label="Settings" active />
        <SidebarItem icon={Icon.HelpCenter} label="Help Center" />
      </nav>

      {user && (
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <img
              src={user.avatar || DEFAULT_LOGO}
              alt={user.fullName}
              className="w-10 h-10 rounded-lg object-cover shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{user.fullName}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  </>
);

export const TopBar: FC<TopBarProps> = ({ company, loading, onOpenSidebar }) => (
  <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10">
    <div className="flex items-center gap-3">
      <button
        className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
        onClick={onOpenSidebar}
      >
        <Icon.Menu />
      </button>

      {loading ? (
        <div className="w-8 h-8 rounded-lg bg-gray-200 animate-pulse shrink-0" />
      ) : (
        <img
          src={company?.logoUrl || DEFAULT_LOGO}
          alt=""
          className="w-8 h-8 rounded-lg object-cover shrink-0 hidden sm:block"
        />
      )}

      <div className="hidden sm:block">
        <p className="text-xs text-gray-500">Company</p>
        <div className="flex items-center gap-1 cursor-pointer">
          {loading ? (
            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
          ) : (
            <span className="text-sm font-semibold text-gray-800 truncate max-w-[120px]">
              {company?.name}
            </span>
          )}
          <Icon.ChevronDown />
        </div>
      </div>
    </div>

    <div className="flex items-center gap-2 sm:gap-4">
      <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
        <Icon.Bell />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
      </button>
      <button className="bg-[#FF8C42] hover:bg-[#e67d3a] text-white px-3 sm:px-5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
        <span className="text-lg leading-none">+</span>
        <span className="hidden sm:inline">Post a job</span>
      </button>
    </div>
  </header>
);
