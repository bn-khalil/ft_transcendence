import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const MainLayoutSidebar = () => {
    return (
        <div>
            <Sidebar/>
            <main>
                <Outlet/>
            </main>
        </div>
    );
};

export default MainLayoutSidebar;