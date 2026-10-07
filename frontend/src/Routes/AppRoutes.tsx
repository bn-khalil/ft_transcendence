import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import SearchOfferPage from "../Pages/OfferPages/SearchOfferPage.tsx";
import LandingPage from '../Pages/PublicPages/LandingPage.tsx';
import PageNotFound from '../Pages/PublicPages/PageNotFound.tsx';
import MainLayoutNavbar from '../Components/Layout/MainLayoutNavbar.tsx';
import OfferPage from '../Pages/OfferPages/OfferPage.tsx';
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
import { MessageProvider } from '../context/MessageContext.tsx';
import HelpCenter from '../Pages/PublicPages/HelpSecter.tsx';
import Form from '../Pages/AuthPages/Form.tsx';
import useUserStore from '../Pages/AuthPages/store.ts';
import UserProfilePage from "../Pages/UserProfilePage/UserProfilePage.tsx";
import Role from '../Pages/AuthPages/Role.tsx';
import CompanyOnboarding from '../Pages/Compnay_Pages/company-onboarding/companyonboarding.tsx';
import CompanyProfile from '../Pages/Compnay_Pages/company-profile/company_profile.tsx';
import CompanySettings from '../Pages/Compnay_Pages/company-settings/company-settings.tsx';
import CompanyDashboard from '../Pages/Compnay_Pages/company-dashboard/company_dashboard.tsx';

function RoleRoute({ allowedRoles }) {
    const user = useUserStore((state) => state.user)

    // if (!user.isComplete && user.role == "COMPANY")
    //     return <Navigate to="/company/onboarding" replace />;

    // if (!user.isComplete && user.role == "USER")
    //     return <Navigate to="/form" replace />;

    if (!user.isComplete || !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}


function ProtectedSignin() {

    // const user = useUserStore((state) => state.user)
    // if (user.role === "USER") {
    //     return <Navigate to="/jobs" replace />;
    // }

    // if (user.role === "COMPANY") {
    //     return <Navigate to="/company/offers" replace />;
    // }

    return <Outlet />;
}

function AppRoutes() {

    return (
        <MessageProvider>
            <BrowserRouter>
                <Routes>
                    <Route element={<ProtectedSignin />}>
                        <Route path="/accounts/login" element={<Signin />} />
                        <Route path="/accounts/register" element={<Signup />} />

                        <Route element={<MainLayoutNavbar />}>
                            <Route index element={<LandingPage />} />
                            <Route path="/find-jobs" element={<SearchOfferPage exetantions={true} />} />
                            <Route path='/offer/:id' element={<OfferPage />} />

                            {/* <Route path="/brows-companies" element={<ListCompanyPage/>} /> */}
                        </Route>
                    </Route>

                    {/* this routes here should be visible to user only */}

                    <Route path="/gettoken" element={<Gettoken />} />
                    <Route path="/role" element={<Role />} />
                    <Route path="/form" element={<Form />} />
                    <Route element={<RoleRoute allowedRoles={["USER"]} />}>
                        <Route element={<UserLayout />}>
                            <Route path='/@me/applications' element={<UserApplicationPage />} />
                            <Route path='/jobs' element={<SearchOfferPage className='xl:w-[90%] mb-30' />} />
                            <Route path='/companies' />
                            <Route path='/@me/chats' />
                            <Route path='/@me/profile' element={<UserProfilePage />} />
                            <Route path="/users/:id/profile" element={<UserProfilePage />} />
                            <Route path='/dashboard' />
                            <Route path='/settings' element={<ProfileSettings />} />
                            <Route path='/help-center' element={<HelpCenter />} />
                            <Route path='/job/:id' element={<OfferPage />} />
                            <Route path="/LoginSettings" element={<LoginSettings />} />
                        </Route>
                    </Route>

                    <Route path='/company/onboarding' element={<CompanyOnboarding />} />
                    {/* and the once here for company  */}
                    <Route element={<RoleRoute allowedRoles={["COMPANY"]} />}>
                        <Route element={<CompanyLayout />}>
                            <Route path='/applications' element={<CompanyApplicationPage />} />
                            <Route path='/company/offers' element={<ListCompanyPage />} />
                            <Route path='/company/dashboard' element={<CompanyDashboard />} />
                            <Route path='/company/chats' />
                            {/*<Route path='/company/settings' element={<CompanySettings/>} />*/}
                            <Route path='/company/settings' element={<CompanySettings />} />
                            <Route path='/company/help-center' element={<HelpCenter />} />
                            <Route path='/company/application/:id/details' element={<ApplicationDetails />} />
                            <Route path='/company/offer/create' element={<CreateOfferPage />} />
                            <Route path='/company/profile' element={<CompanyProfile />} />
                        </Route>
                    </Route>

                    <Route path="*" element={<PageNotFound />} />
                </Routes>
            </BrowserRouter>
        </MessageProvider>
    );
}

export default AppRoutes;
