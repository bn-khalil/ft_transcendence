import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBarUser from './TopBarUser';

const MainLayoutSidebar = () => {
    return (
        <div className='text-gray-500 h-screen overflow-hidden text-sm font-sans flex'>
            <Sidebar/>
            <main className='w-full'>
                <TopBarUser/>
                <div className="w-full h-full overflow-y-scroll">
                    <Outlet/>
                </div>
            </main>
        </div>
    );
};

export default MainLayoutSidebar;