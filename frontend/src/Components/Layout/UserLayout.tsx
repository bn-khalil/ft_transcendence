import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBarUser from './TopBarUser';

const UserLayout = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="text-gray-500 h-screen overflow-hidden text-sm font-sans flex">
      <Sidebar isOpen={isOpen} setIsOpen={() => setIsOpen(!isOpen)} />
      <main className="w-full flex-1 flex flex-col h-full overflow-hidden">
        <TopBarUser onToggle={() => setIsOpen(!isOpen)} />
        <div className="w-full h-full overflow-y-scroll">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default UserLayout;