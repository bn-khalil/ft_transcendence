import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";

import SearchOfferPage from "../Pages/OfferPages/SearchOfferPage.tsx";
import LegalPage from "../Pages/PublicPages/LegalPage";
import LandingPage from "../Pages/PublicPages/LandingPage.tsx";
import PageNotFound from "../Pages/PublicPages/PageNotFound.tsx";
import MainLayoutNavbar from "../Components/Layout/MainLayoutNavbar.tsx";
import OfferPage from "../Pages/OfferPages/OfferPage.tsx";

import Signin from "../Pages/AuthPages/Signin.tsx";
import Signup from "../Pages/AuthPages/Signup.tsx";
import Gettoken from "../Pages/AuthPages/Gettoken.tsx";
import ProfileSettings from "../Pages/AuthPages/ProfileSettings.tsx";
import LoginSettings from "../Pages/AuthPages/LoginSettings.tsx";
import Form from "../Pages/AuthPages/Form.tsx";
import Role from "../Pages/AuthPages/Role.tsx";

import UserApplicationPage from "../Pages/ApplicationPages/UserApplicationPage.tsx";
import CompanyApplicationPage from "../Pages/ApplicationPages/CompanyApplicationPage.tsx";
import ApplicationDetails from "../Pages/ApplicationPages/ApplicationDetails.tsx";
import ApplicationUserDetails from "../Pages/ApplicationPages/ApplicationUserDetails.tsx";

import UserLayout from "../Components/Layout/UserLayout.tsx";
import CompanyLayout from "../Components/Layout/CompanyLayout.tsx";

import ListCompanyPage from "../Pages/OfferPages/ListCompanyPage.tsx";
import CreateOfferPage from "../Pages/OfferPages/CreateOfferPage.tsx";

import { MessageProvider } from "../context/MessageContext.tsx";

import HelpCenter from "../Pages/PublicPages/HelpSecter.tsx";
import UserProfilePage from "../Pages/UserProfilePage/UserProfilePage.tsx";
import MessagesPage from "../Pages/MessagesPage/MessagesPage.tsx";

import CompaniesPage from "../Pages/CompanyPages/CompaniesPage.jsx";
import CompanyProfile from "../Pages/CompanyPages/CompanyProfile.jsx";
import PublicCompanyProfile from "../Pages/CompanyPages/PublicCompanyProfile.jsx";
import CompanySettings from "../Pages/CompanyPages/CompanySettings.jsx";
import { CompanyProvider } from "../Pages/CompanyPages/CompanyProvider.jsx";
import CompanyDashboard from "../Pages/CompanyPages/CompanyDashboard.jsx";

import useUserStore from "../Pages/AuthPages/userStore.ts";
import { getAuthProfile } from "../network/lib/auth.ts";

type UserRole = "USER" | "COMPANY" | "ADMIN";

interface RoleRouteProps {
  allowedRoles: UserRole[];
}

function getUserDestination(user: { role?: string; isComplete?: boolean }): string {
  if (user.role === "USER") return user.isComplete ? "/jobs" : "/form";
  if (user.role === "COMPANY") return user.isComplete ? "/company/dashboard" : "/company/onboarding";
  if (user.role === "ADMIN") return "/company/dashboard";
  return "/role";
}

function RequireAuth() {
  const [status, setStatus] = useState<
    "checking" | "authenticated" | "unauthenticated"
  >("checking");

  useEffect(() => {
    let active = true;

    const token = localStorage.getItem("token");

    if (!token) {
      setStatus("unauthenticated");
      return;
    }

    getAuthProfile()
      .then(() => {
        if (active) {
          setStatus("authenticated");
        }
      })
      .catch(() => {
        if (!active) return;

        localStorage.removeItem("token");
        localStorage.removeItem("user-storage");
        localStorage.removeItem("company-storage");

        setStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return <div>Checking session...</div>;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/accounts/login" replace />;
  }

  return <Outlet />;
}

function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const user = useUserStore((state) => state.user);

  if (!allowedRoles.includes(user.role as UserRole)) {
    return <Navigate to={getUserDestination(user)} replace />;
  }
  if (user.role !== "ADMIN" && !user.isComplete) {
    return <Navigate to={getUserDestination(user)} replace />;
  }

  return <Outlet />;
}

function OnboardingRoute({ role }: { role: "USER" | "COMPANY" }) {
  const user = useUserStore((state) => state.user);
  if (user.role !== role || user.isComplete) {
    return <Navigate to={getUserDestination(user)} replace />;
  }
  return <Outlet />;
}

function RoleSelectionRoute() {
  const user = useUserStore((state) => state.user);

  if (["USER", "COMPANY", "ADMIN"].includes(user.role)) {
    return <Navigate to={getUserDestination(user)} replace />;
  }

  return <Outlet />;
}

function ProtectedSignin() {
  const user = useUserStore((state) => state.user);
  const token = localStorage.getItem("token");

  if (!token) {
    return <Outlet />;
  }

  return <Navigate to={getUserDestination(user ?? {})} replace />;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <MessageProvider>
        <Routes>
          <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
          <Route path="/terms-of-service" element={<LegalPage kind="terms" />} />
          <Route element={<MainLayoutNavbar />}>
            <Route index element={<LandingPage />} />
            <Route path="/find-jobs" element={<SearchOfferPage exetantions={true} />} />
            <Route path="/offer/:id" element={<OfferPage />} />
          </Route>

          <Route element={<ProtectedSignin />}>
            <Route path="/accounts/login" element={<Signin />} />
            <Route path="/accounts/register" element={<Signup />} />
          </Route>

          <Route path="/gettoken" element={<Gettoken />} />
          <Route element={<RequireAuth />}>
            <Route element={<RoleSelectionRoute />}>
              <Route path="/role" element={<Role />} />
            </Route>

            <Route element={<OnboardingRoute role="USER" />}>
              <Route path="/form" element={<Form />} />
            </Route>

            <Route element={<OnboardingRoute role="COMPANY" />}>
              <Route element={<CompanyProvider />}>
                <Route path="/company/onboarding" element={<CompanySettings />} />
              </Route>
            </Route>

            <Route element={<RoleRoute allowedRoles={["USER"]} />}>
              <Route element={<UserLayout />}>
                <Route path="/@me/applications" element={<UserApplicationPage />} />
                <Route path="/dashboard" element={<Navigate to="/jobs" replace />} />
                <Route path="/jobs" element={<SearchOfferPage className="xl:w-[90%]" />} />
                <Route path="/companies" element={<CompaniesPage />} />
                <Route path="/companies/:companyId" element={<PublicCompanyProfile />} />
                <Route path="/@me/chats" element={<MessagesPage />} />
                <Route path="/@me/profile" element={<UserProfilePage />} />
                <Route path="/users/:id/profile" element={<UserProfilePage />} />
                <Route path="/settings" element={<ProfileSettings />} />
                <Route path="/help-center" element={<HelpCenter />} />
                <Route path="/job/:id" element={<OfferPage />} />
                <Route path="/LoginSettings" element={<LoginSettings />} />
                <Route path="/@me/applications/:id/details" element={<ApplicationUserDetails />} />
              </Route>
            </Route>

            <Route element={<RoleRoute allowedRoles={["COMPANY", "ADMIN"]} />}>
              <Route element={<CompanyProvider />}>
                <Route element={<CompanyLayout />}>
                  <Route path="/applications" element={<CompanyApplicationPage />} />
                  <Route path="/company/offers" element={<ListCompanyPage />} />
                  <Route path="/company/dashboard" element={<CompanyDashboard />} />
                  <Route path="/company/settings" element={<CompanySettings />} />
                  <Route path="/company/help-center" element={<HelpCenter />} />
                  <Route path="/company/application/:id/details" element={<ApplicationDetails />} />
                  <Route path="/company/offer/create" element={<CreateOfferPage />} />
                  <Route path="/company/profile" element={<CompanyProfile />} />
                </Route>
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </MessageProvider>
    </BrowserRouter>
  );
}

export default AppRoutes;
