import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LandingPage from "../Pages/LandingPage.tsx";
import SearchOfferPage from "../Pages/OfferPages/SearchOfferPage.tsx";
import PageNotFound from '../Pages/PageNotFound.tsx';
import MainLayoutNavbar from '../Components/Layout/MainLayoutNavbar.tsx';
import MainLayoutSidebar from '../Components/Layout/MainLayoutSidebar.tsx';
import OfferPage from '../Pages/OfferPages/OfferPage.tsx';
import CompanySettings from '../Pages/Compnay_Pages/CompanySetting.tsx';

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<MainLayoutNavbar/>}>
                    <Route index element={<LandingPage />} />
                    <Route path="/find-jobs" element={<SearchOfferPage/>} />
                    <Route path="/job/:id" element={<OfferPage/>} />
                </Route>
                <Route element={<MainLayoutSidebar/>}>
                </Route>

                <Route path="/settings" element={<CompanySettings companyId="ea657d67-c2cf-497f-ad87-10818145b4ae" />} />
                <Route path="*" element={<PageNotFound/>} />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;