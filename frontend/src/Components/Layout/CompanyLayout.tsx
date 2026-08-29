import React from 'react'
import { Outlet } from 'react-router-dom';
import TopBarUser from './TopBarUser';
import TopBarCompany from './TopBarCompany';
import Sidebar from './Sidebar';
import CompanySideBar from './CompanySideBar';

function CompanyLayout() {
    return (
        <div className='text-gray-500 h-screen overflow-hidden text-sm font-sans flex'>
            <CompanySideBar/>
            <main className='w-full'>
                <TopBarCompany/>
                <div className="w-full h-full overflow-y-scroll">
                    <Outlet/>
                </div>
            </main>
        </div>
    );
}

export default CompanyLayout