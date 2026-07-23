import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const MainLayoutNavbar = () => {
    return (
        <div className='text-gray-500 text-sm font-sans'>
            {/* check header is not authenticated */}
            <Header/>
            <main className='container mx-auto'>
                <Outlet/>
            </main>
            <Footer/>
        </div>
    );
};

export default MainLayoutNavbar;