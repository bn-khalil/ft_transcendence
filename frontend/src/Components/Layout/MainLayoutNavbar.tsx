import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const MainLayoutNavbar = () => {
    return (
        <div className='text-gray-500 text-sm font-sans'>
            {/* check header is not authenticated */}
            <Header/>
                <main className=''>
                    <Outlet/>
                </main>
            <Footer/>
        </div>
    );
};

export default MainLayoutNavbar;