import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './UserSideBar';
import TopBarUser from './TopBarUser';

const UserLayout = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="text-gray-500 h-screen overflow-hidden text-sm font-sans flex">
      <Sidebar isOpen={isOpen} setIsOpen={() => setIsOpen(!isOpen)} />
      <main className="w-full flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="absolute  border border-global/20 -z-40 w-150 h-150 -right-5 bottom-[-22%] max-2xl:bottom-[-60%] bg-[#fffaf6]  bottom -skew-y-30"></div>
        <div className="absolute border border-global/20 -z-50 w-150 h-150 right-0 translate-x-120 -translate-y-100 max-2xl:-translate-y-20 bottom-[-20%] bottom -skew-y-30"></div>
        <TopBarUser onToggle={() => setIsOpen(!isOpen)} />
        <div className="w-full h-full overflow-y-scroll">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default UserLayout;