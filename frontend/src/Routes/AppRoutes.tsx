// import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
// import SearchOfferPage from "../Pages/OfferPages/SearchOfferPage.tsx";
// // import LandingPage from '../Pages/LandingPage.tsx';
// // import PageNotFound from '../Pages/PageNotFound.tsx';
// import MainLayoutNavbar from '../Components/Layout/MainLayoutNavbar.tsx';
// import OfferPage from '../Pages/OfferPages/OfferPage.tsx';
// import CompanySettings from '../Pages/Compnay_Pages/company-settings/company-settings.tsx';
// import CompanyProfile from '../Pages/Compnay_Pages/company-profile/company_profile.tsx';
// import CompanyOnboarding from '../Pages/Compnay_Pages/company-settings/companyOnboarding.tsx';
// import { CompanyGuard } from '../Pages/Compnay_Pages/company-settings/company-guard.tsx';
// import Signin from '../Pages/AuthPages/Signin.tsx';
// import Signup from '../Pages/AuthPages/Signup.tsx';
// import Gettoken from '../Pages/AuthPages/Gettoken.tsx';
// import ProfileSettings from '../Pages/AuthPages/ProfileSettings.tsx';
// import LoginSettings from '../Pages/AuthPages/LoginSettings.tsx';
// import UserApplicationPage from '../Pages/ApplicationPages/UserApplicationPage.tsx';
// import UserLayout from '../Components/Layout/UserLayout.tsx';
// import CompanyLayout from '../Components/Layout/CompanyLayout.tsx';
// import CompanyApplicationPage from '../Pages/ApplicationPages/CompanyApplicationPage.tsx';
// import ListCompanyPage from '../Pages/OfferPages/ListCompanyPage.tsx';
// import ApplicationDetails from '../Pages/ApplicationPages/ApplicationDetails.tsx';
// import CreateOfferPage from '../Pages/OfferPages/CreateOfferPage.tsx';
// // import Message from '../Components/Common/Message.tsx';
// import { MessageProvider } from '../context/MessageContext.tsx';
// import { getAuthProfile } from '../network/lib/auth.ts';
// import { useEffect, useState } from 'react';
// import useDataStore from '../Pages/AuthPages/store.ts';
// import HelpCenter from '../Pages/PublicPages/HelpSecter.tsx';
// import Form from '../Pages/AuthPages/Form.tsx';
// import useUserStore from '../Pages/AuthPages/store.ts';

// //@ts-nocheck

// function ProtectedRoute() {

//     // const role = useDataStore((state) => state.role)
//     const user = useUserStore((state) => state.user)

//     if (!user.role) {
//         return <Navigate to="/accounts/login" replace />;
//     }

//     return <Outlet />;
// }

// function FormRoute() {

//     // const role = useDataStore((state) => state.role)

//     // const isComplete = useDataStore((state) => state.isComplete)

//  const user = useUserStore((state) => state.user)

//     if (!user.role) {
//         return <Navigate to="/accounts/login" replace />;
//     }

//     if (user.isComplete)
//         return <Navigate to="/dashboard" replace />;

//     return <Outlet />;
// }

// function GAuthRoute() {

//     // const role = useDataStore((state) => state.role)

//     // const GAuth = useDataStore((state) => state.gauth)

//      const user = useUserStore((state) => state.user)

//     if (!user.role) {
//         return <Navigate to="/accounts/login" replace />;
//     }

//     if (user.GAuth)
//         return <Navigate to="/settings" replace />;

//     return <Outlet />;
// }



// function RoleRoute({ allowedRoles }) {

//     // const role = useDataStore((state) => state.role)

//     // const isComplete = useDataStore((state) => state.isComplete)

//      const user = useUserStore((state) => state.user)


//     if (!user.role) {
//         return <Navigate to="/accounts/login" replace />;
//     }

//     if (!user.isComplete && user.role == "COMPANY")
//         return <Navigate to="/cform" replace />;

//     if (!user.isComplete && user.role == "USER")
//         return <Navigate to="/form" replace />;

//     if (!allowedRoles.includes(user.role)) {
//         return <Navigate to="/unauthorized" replace />;
//     }

//     return <Outlet />;
// }


// function ProtectedSignin() {

//     // const role = useDataStore((state) => state.role)
//      const user = useUserStore((state) => state.user)
//     if (user.role === "USER") {
//         return <Navigate to="/jobs" replace />;
//     }

//     if (user.role === "COMPANY") {
//         return <Navigate to="/company/offers" replace />;
//     }

//     return <Outlet />;
// }

// function AppRoutes() {

//     return (
//         <MessageProvider>
//             <BrowserRouter>
//                 <Routes>
//                         <Route path="/accounts/login" element={<Signin/>} />
//                         <Route path="/accounts/register" element={<Signup/>} />
//                         <Route path="/gettoken" element={<Gettoken/>} />
//                         <Route path="/settings" element={<ProfileSettings/>} />
//                         <Route path="/LoginSettings" element={<LoginSettings/>} />

//                     <Route element={<MainLayoutNavbar/>}>
//                         {/* <Route index element={<LandingPage />} /> */}
//                         <Route path="/find-jobs" element={<SearchOfferPage/>} />
//                         <Route path="/job/:id" element={<OfferPage/>} />

//                         {/* <Route path="/brows-companies" element={<ListCompanyPage/>} /> */}
//                     </Route>

//                     <Route path="/gettoken" element={<Gettoken />} />


//                     <Route element={<FormRoute />}>
//                         {/* <Route element={<UserLayout />}> */}
//                         <Route path="/form" element={<Form />} />
//                         {/* <Route path='/settings' element={<ProfileSettings />} /> */}
//                         {/* </Route> */}
//                     </Route>



//                     {/* this routes here should be visible to user only */}

//                     <Route element={<UserLayout/>}>
//                         <Route path='/@me/applications' element={<UserApplicationPage/>}/>
//                         <Route path='/jobs' element={<SearchOfferPage className='xl:w-[90%]'/>}/>
//                         <Route path='/companies'/>
//                         <Route path='/@me/chats' />
//                         <Route path='/@me/profile' />
//                         <Route path='/dashboard'/>
//                         <Route path='/settings'/>
//                         <Route path='/help-center'/>
//                         <Route path='/offer/:id' element={<OfferPage/>}/>
//                     </Route>

//                     {/* and the once here for company  */}

//                     <Route element={<RoleRoute allowedRoles={["USER"]} />}>
//                         <Route element={<UserLayout />}>
//                             <Route path='/@me/applications' element={<UserApplicationPage />} />
//                             <Route path='/jobs' element={<SearchOfferPage className='xl:w-[90%] mb-30' />} />
//                             <Route path='/companies' />
//                             <Route path='/@me/chats' />
//                             <Route path='/@me/profile' />
//                             <Route path='/dashboard' />
//                             <Route path='/settings' element={<ProfileSettings />} />
//                             <Route path='/help-center' element={<HelpCenter />} />
//                             <Route path='/job/:id' element={<OfferPage />} />
//                             {/* <Route path="/LoginSettings" element={<LoginSettings />} /> */}
//                         </Route>
//                     </Route>
//                     <Route element={<RoleRoute allowedRoles={["USER"]} />}>
//                         <Route element={<GAuthRoute/>}>
//                         <Route element={<UserLayout />}>
//                             <Route path="/LoginSettings" element={<LoginSettings />} />
//                         </Route>
//                         </Route>
//                     </Route>

//                     {/* and the once here for company  */}
//                     <Route element={<RoleRoute allowedRoles={["COMPANY"]} />}>
//                         <Route element={<CompanyLayout />}>
//                             <Route path='/applications' element={<CompanyApplicationPage />} />
//                             <Route path='/company/offers' element={<ListCompanyPage />} />
//                             <Route path='/company/dashboard' />
//                             <Route path='/company/chats' />
//                             <Route path='/company/profile' />
//                             <Route path='/company/settings' element={<CompanySettings />} />
//                             <Route path='/company/help-center' element={<HelpCenter />} />
//                             <Route path='/company/application/:id/details' element={<ApplicationDetails />} />
//                             <Route path='/company/offer/create' element={<CreateOfferPage />} />
//                         </Route>
//                     </Route>

//                     {/* <Route path="*" element={<PageNotFound/>} /> */}
//                 </Routes>
//             </BrowserRouter>
//         </MessageProvider>
//     );
// }

// export default AppRoutes;

import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import SearchOfferPage from "../Pages/OfferPages/SearchOfferPage.tsx";
import LandingPage from '../Pages/PublicPages/LandingPage.tsx';
import PageNotFound from '../Pages/PublicPages/PageNotFound.tsx';
import MainLayoutNavbar from '../Components/Layout/MainLayoutNavbar.tsx';
import OfferPage from '../Pages/OfferPages/OfferPage.tsx';
// import CompanySettings from '../Pages/Compnay_Pages/CompanySetting.tsx';
// import CompanyOnboarding from '../Pages/Compnay_Pages/company-settings/CompanyOnboarding.tsx';
// import { CompanyGuard } from '../Pages/Compnay_Pages/company-settings/company-guard.tsx';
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
// import { getAuthProfile } from '../network/lib/auth.ts';
// import { useEffect, useState } from 'react';
// import useDataStore from '../Pages/AuthPages/store.ts';
import HelpCenter from '../Pages/PublicPages/HelpSecter.tsx';
import Form from '../Pages/AuthPages/Form.tsx';
import useUserStore from '../Pages/AuthPages/store.ts';
import UserProfilePage from "../Pages/UserProfilePage/UserProfilePage.tsx";
import Role from '../Pages/AuthPages/Role.tsx';
import CompanyOnboarding from '../Pages/Compnay_Pages/company-settings/companyOnboarding.tsx';
import CompanyProfile from '../Pages/Compnay_Pages/company-profile/company_profile.tsx';

function ProtectedRoute() {
    const user = useUserStore((state) => state.user)

    if (!user.role) {
        return <Navigate to="/accounts/login" replace />;
    }

    return <Outlet />;
}

function FormRoute() {
    const user = useUserStore((state) => state.user)

    if (!user.role) {
        return <Navigate to="/accounts/login" replace />;
    }

    if (user.isComplete)
        return <Navigate to="/dashboard" replace />;

    return <Outlet />;
}

function GAuthRoute() {
    const user = useUserStore((state) => state.user)

    if (!user.role) {
        return <Navigate to="/accounts/login" replace />;
    }

    if (user.gAuth)
        return <Navigate to="/settings" replace />;

    return <Outlet />;
}



function RoleRoute({ allowedRoles }) {
    const user = useUserStore((state) => state.user)

    if (!user.role) {
        return <Navigate to="/role" replace />;
    }

    if (!user.isComplete && user.role == "COMPANY")
        return <Navigate to="/company/onboarding " replace />;

    if (!user.isComplete && user.role == "USER")
        return <Navigate to="/form" replace />;

    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}


function ProtectedSignin() {

    const user = useUserStore((state) => state.user)
    if (user.role === "USER") {
        return <Navigate to="/jobs" replace />;
    }

    if (user.role === "COMPANY") {
        return <Navigate to="/company/offers" replace />;
    }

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

                    <Route path="/gettoken" element={<Gettoken />} />
                    <Route path="/role" element={<Role />} />


                    <Route element={<FormRoute />}>
                        {/* <Route element={<UserLayout />}> */}
                        <Route path="/form" element={<Form />} />
                        {/* <Route path='/settings' element={<ProfileSettings />} /> */}
                        {/* </Route> */}
                    </Route>



                    {/* this routes here should be visible to user only */}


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
                            {/* <Route path="/LoginSettings" element={<LoginSettings />} /> */}
                        </Route>
                    </Route>
                    <Route element={<RoleRoute allowedRoles={["USER"]} />}>
                        <Route element={<GAuthRoute />}>
                            <Route element={<UserLayout />}>
                                <Route path="/LoginSettings" element={<LoginSettings />} />
                            </Route>
                        </Route>
                    </Route>

                    <Route path='/company/onboarding' element={<CompanyOnboarding />} />
                    {/* and the once here for company  */}
                    <Route element={<RoleRoute allowedRoles={["COMPANY"]} />}>
                        <Route element={<CompanyLayout />}>
                            <Route path='/applications' element={<CompanyApplicationPage />} />
                            <Route path='/company/offers' element={<ListCompanyPage />} />
                            <Route path='/company/dashboard' />
                            <Route path='/company/chats' />
                            <Route path='/company/profile' />
                            {/* <Route path='/company/settings' element={<CompanySettings />} /> */}
                            <Route path='/company/help-center' element={<HelpCenter />} />
                            <Route path='/company/application/:id/details' element={<ApplicationDetails />} />
                            <Route path='/company/offer/create' element={<CreateOfferPage />} />
                            {/* <Route path='/company/onboarding' element={<CompanyOnboarding />} /> */}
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
