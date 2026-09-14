import { BrowserRouter, Route, Routes } from 'react-router-dom';
import SearchOfferPage from "../Pages/OfferPages/SearchOfferPage.tsx";
// import LandingPage from '../Pages/LandingPage.tsx';
// import PageNotFound from '../Pages/PageNotFound.tsx';
import MainLayoutNavbar from '../Components/Layout/MainLayoutNavbar.tsx';
import OfferPage from '../Pages/OfferPages/OfferPage.tsx';
import CompanySettings from '../Pages/Compnay_Pages/CompanySetting.tsx';
import CompanyProfile from '../Pages/Compnay_Pages/company-profile/company_profile.tsx';
import CompanyOnboarding from '../Pages/Compnay_Pages/company-settings/CompanyOnboarding.tsx';
import { CompanyGuard } from '../Pages/Compnay_Pages/company-settings/company-guard.tsx';
import Signin from '../Pages/AuthPages/Signin.tsx';
import Signup from '../Pages/AuthPages/Signup.tsx';
import Gettoken from '../Pages/AuthPages/Gettoken.tsx';
import ProfileSettings from '../Pages/AuthPages/ProfileSettings.tsx';
import LoginSettings from '../Pages/AuthPages/LoginSettings.tsx';
import UserApplicationPage from '../Pages/ApplicationPages/UserApplicationPage.tsx';
import UserLayout from '../Components/Layout/UserLayout.tsx';
import CompanyLayout from '../Components/Layout/CompanyLayout.tsx';
import CompanyApplicationPage from '../Pages/ApplicationPages/CompanyApplicationPage.tsx';
import ListCompanyPage from '../Pages/OfferPages/ListCompanyPage.tsx';
import ApplicationDetails from '../Pages/ApplicationPages/ApplicationDetails.tsx';
import CreateOfferPage from '../Pages/OfferPages/CreateOfferPage.tsx';
// import Message from '../Components/Common/Message.tsx';
import { MessageProvider } from '../context/MessageContext.tsx';

function AppRoutes() {

    return (
        <MessageProvider>
            <BrowserRouter>
                <Routes>
                        <Route path="/accounts/login" element={<Signin/>} />
                        <Route path="/accounts/register" element={<Signup/>} />
                        <Route path="/gettoken" element={<Gettoken/>} />
                        <Route path="/settings" element={<ProfileSettings/>} />
                        <Route path="/LoginSettings" element={<LoginSettings/>} />

                    <Route element={<MainLayoutNavbar/>}>
                        {/* <Route index element={<LandingPage />} /> */}
                        <Route path="/find-jobs" element={<SearchOfferPage/>} />
                        <Route path="/job/:id" element={<OfferPage/>} />

                        {/* <Route path="/brows-companies" element={<ListCompanyPage/>} /> */}
                    </Route>

                    {/* this routes here should be visible to user only */}
                    
                    <Route element={<UserLayout/>}>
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

                    {/* and the once here for company  */}

                    <Route path='/company/onboarding' element={<CompanyGuard/>}>
                        <Route index element={<CompanyOnboarding/>}/>
                    </Route>

                    <Route element={<CompanyLayout/>}>
                        <Route path='/company/profile' element={<CompanyProfile/>}/>
                        <Route path='/company/profile/:id' element={<CompanyProfile/>}/>
                        <Route path='/applications' element={<CompanyApplicationPage/>}/>
                        <Route path='/company/offers' element={<ListCompanyPage/>}/>
                        <Route path='/company/dashboard'/>
                        <Route path='/company/chats'/>
                        <Route path='/company/setting' element={<CompanySettings/>} />
                        <Route path='/company/settings' element={<CompanySettings/>} />
                        <Route path='/company/application/:id/details' element={<ApplicationDetails/>}/>
                        <Route path='/company/offer/create' element={<CreateOfferPage/>}/>
                    </Route>

                    {/* <Route path="*" element={<PageNotFound/>} /> */}
                </Routes>
            </BrowserRouter>
        </MessageProvider>
    );
}

export default AppRoutes;
