import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LandingPage from "../Pages/LandingPage.tsx";
import SearchOfferPage from "../Pages/OfferPages/SearchOfferPage.tsx";
import PageNotFound from '../Pages/PageNotFound.tsx';
import MainLayoutNavbar from '../Components/Layout/MainLayoutNavbar.tsx';
import MainLayoutSidebar from '../Components/Layout/MainLayoutSidebar.tsx';
import OfferPage from '../Pages/OfferPages/OfferPage.tsx';
import Signin from '../Pages/AuthPages/Signin.tsx';
import Signup from '../Pages/AuthPages/Signup.tsx';
import Gettoken from '../Pages/AuthPages/Gettoken.tsx';
import ProfileSettings from '../Pages/AuthPages/ProfileSettings.tsx';
import LoginSettings from '../Pages/AuthPages/LoginSettings.tsx';
import UserApplicationPage from '../Pages/ApplicationPages/UserApplicationPage.tsx';

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                    <Route path="/accounts/login" element={<Signin/>} />
                    <Route path="/accounts/register" element={<Signup/>} />
                    <Route path="/gettoken" element={<Gettoken/>} />
                    <Route path="/settings" element={<ProfileSettings/>} />
                    <Route path="/LoginSettings" element={<LoginSettings/>} />

                <Route element={<MainLayoutNavbar/>}>
                    <Route index element={<LandingPage />} />
                    <Route path="/find-jobs" element={<SearchOfferPage/>} />
                    <Route path="/job/:id" element={<OfferPage/>} />

                    {/* <Route path="/brows-companies" element={<ListCompanyPage/>} /> */}
                </Route>

                <Route element={<MainLayoutSidebar/>}>
                    <Route path='/@me/applications' element={<UserApplicationPage/>}/>
                    <Route path='/jobs' element={<SearchOfferPage className='xl:w-[90%]'/>}/>
                    <Route path='/companies'/>
                    <Route path='/@me/chats' />
                    <Route path='/@me/profile' />
                    <Route path='/dashboard'/>
                    <Route path='/settings'/>
                    <Route path='/help-center'/>
                    <Route path='/offer/:id' element={<OfferPage/>}/>
                </Route>

                <Route path="*" element={<PageNotFound/>} />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;