import { lazy } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import LandingPage from "../Pages/PublicPages/LandingPage.tsx";
import PageNotFound from "../Pages/PublicPages/PageNotFound.tsx";
import MainLayoutNavbar from "../Components/Layout/MainLayoutNavbar.tsx";
import { MessageProvider } from "../context/MessageProvider";
import useUserStore from "../Pages/AuthPages/userStore.ts";
import { accountDestination } from "../Pages/AuthPages/accountSession";
import { candidateJobReturn } from "../utils/jobReturn";
import SessionGate from "./SessionGate";

const Signin = lazy(() => import("../Pages/AuthPages/Signin"));
const UserLayout = lazy(() => import("../Components/Layout/UserLayout"));
const CompanyLayout = lazy(() => import("../Components/Layout/CompanyLayout"));
const ChatProvider = lazy(() => import("../context/ChatProvider"));
const LegalPage = lazy(() => import("../Pages/PublicPages/LegalPage"));
const SearchOfferPage = lazy(() => import("../Pages/OfferPages/SearchOfferPage.tsx"));
const OfferPage = lazy(() => import("../Pages/OfferPages/OfferPage.tsx"));
const Signup = lazy(() => import("../Pages/AuthPages/Signup.tsx"));
const Gettoken = lazy(() => import("../Pages/AuthPages/Gettoken.tsx"));
const ProfileSettings = lazy(() => import("../Pages/AuthPages/ProfileSettings.tsx"));
const LoginSettings = lazy(() => import("../Pages/AuthPages/LoginSettings.tsx"));
const UserApplicationPage = lazy(() => import("../Pages/ApplicationPages/UserApplicationPage.tsx"));
const CompanyApplicationPage = lazy(() => import("../Pages/ApplicationPages/CompanyApplicationPage.tsx"));
const ListCompanyPage = lazy(() => import("../Pages/OfferPages/ListCompanyPage.tsx"));
const ApplicationDetails = lazy(() => import("../Pages/ApplicationPages/ApplicationDetails.tsx"));
const CreateOfferPage = lazy(() => import("../Pages/OfferPages/CreateOfferPage.tsx"));
const CompanyOfferDetailsPage = lazy(() => import("../Pages/OfferPages/CompanyOfferDetailsPage.tsx"));
const HelpCenter = lazy(() => import("../Pages/PublicPages/HelpSecter.tsx"));
const Form = lazy(() => import("../Pages/AuthPages/Form.tsx"));
const UserProfilePage = lazy(() => import("../Pages/UserProfilePage/UserProfilePage.tsx"));
const MessagesPage = lazy(() => import("../Pages/MessagesPage/MessagesPage.tsx"));
const Role = lazy(() => import("../Pages/AuthPages/Role.tsx"));
const CompaniesPage = lazy(() => import("../Pages/CompanyPages/CompaniesPage.jsx"));
const CompanyProfile = lazy(() => import("../Pages/CompanyPages/CompanyProfile.jsx"));
const PublicCompanyProfile = lazy(() => import("../Pages/CompanyPages/PublicCompanyProfile.jsx"));
const CompanySettings = lazy(() => import("../Pages/CompanyPages/CompanySettings.jsx"));
const CompanyDashboard = lazy(() => import("../Pages/CompanyPages/CompanyDashboard"));
const ApplicationUserDetails = lazy(() => import("../Pages/ApplicationPages/ApplicationUserDetails.tsx"));
const FeedPage = lazy(() => import("../Pages/FeedPage/FeedPage"));
const PostDetailPage = lazy(() => import("../Pages/FeedPage/PostDetailPage"));
const FriendsList = lazy(() => import("../Sections/ApplicationSections/FriendsList.tsx"));
const CompanyFollowersPage = lazy(() => import("../Sections/ApplicationSections/CompanyFollowersPage.tsx"));

interface RoleRouteProps {
  allowedRoles: string[];
}

function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { pathname, search } = useLocation();
  const user = useUserStore((state) => state.user);
  const searchParams = new URLSearchParams({ returnTo: pathname + search });
  const requestedJob = candidateJobReturn(searchParams);
  if (!localStorage.getItem("token")) {
    return <Navigate to={requestedJob ? `/accounts/login?${searchParams}` : "/accounts/login"} replace />;
  }
  if (!allowedRoles.includes(user.role) || !user.isComplete) {
    return <Navigate to={accountDestination(user, requestedJob)} replace />;
  }
  return <Outlet />;
}

function OnboardingRoute({ step }: { step: "candidate" | "company" | "role" }) {
  const user = useUserStore((state) => state.user);
  if (!localStorage.getItem("token")) return <Navigate to="/accounts/login" replace />;
  const allowed = step === "role" ? !user.role :
    !user.isComplete && user.role === (step === "candidate" ? "USER" : "COMPANY");
  return allowed ? <Outlet /> : <Navigate to={accountDestination(user)} replace />;
}

function ProtectedSignin() {
  const { pathname, search } = useLocation();
  const user = useUserStore((state) => state.user);
  if (!localStorage.getItem("token")) return <Outlet />;

  const requestedJob = candidateJobReturn(new URLSearchParams(search));
  let next = accountDestination(user, requestedJob);
  if (user.role === "USER" && user.isComplete) {
    if (pathname === "/find-jobs") next = `/jobs${search}`;
    if (pathname.startsWith("/offer/")) next = pathname.replace("/offer/", "/job/") + search;
  }
  return <Navigate to={next} replace state={requestedJob ? { returnTo: requestedJob } : undefined} />;
}

function RoleBasedLayout() {
  const user = useUserStore((state) => state.user);
  if (user.role === "COMPANY") return <CompanyLayout />;
  return <UserLayout />;
}

function AppRoutes() {
  return (
    <MessageProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/privacy-policy"
            element={<LegalPage kind="privacy" />}
          />
          <Route
            path="/terms-of-service"
            element={<LegalPage kind="terms" />}
          />

          <Route path="/gettoken" element={<Gettoken />} />
          <Route element={<SessionGate />}>
            <Route element={<ProtectedSignin />}>
              <Route path="/accounts/login" element={<Signin />} />
              <Route path="/accounts/register" element={<Signup />} />

              <Route element={<MainLayoutNavbar />}>
                <Route index element={<LandingPage />} />
                <Route
                  path="/find-jobs"
                  element={<SearchOfferPage exetantions={true} />}
                />
                <Route path="/offer/:id" element={<OfferPage />} />
              </Route>
            </Route>

            <Route element={<OnboardingRoute step="candidate" />}>
              <Route path="/form" element={<Form />} />
            </Route>

            <Route element={<OnboardingRoute step="role" />}>
              <Route path="/role" element={<Role />} />
            </Route>

            <Route element={<OnboardingRoute step="company" />}>
              <Route path="/company/onboarding" element={<CompanySettings />} />
            </Route>

            <Route element={<RoleRoute allowedRoles={["USER", "COMPANY"]} />}>
              <Route element={<ChatProvider />}>
                <Route element={<RoleBasedLayout />}>
                  <Route path="/posts/:id" element={<PostDetailPage />} />
                  <Route path="/companies" element={<CompaniesPage />} />
                  <Route path="/companies/:companyId" element={<PublicCompanyProfile />} />

                  <Route element={<RoleRoute allowedRoles={["USER"]} />}>
                    <Route path="/home" element={<FeedPage />} />
                    <Route path="/@me/applications" element={<UserApplicationPage />} />
                    <Route path="/jobs" element={<SearchOfferPage className="xl:w-[90%]" />} />
                    <Route path="/@me/chats" element={<MessagesPage />} />
                    <Route path="/@me/profile" element={<UserProfilePage />} />
                    <Route path="/users/:id/profile" element={<UserProfilePage />} />
                    <Route path="/settings" element={<ProfileSettings />} />
                    <Route path="/help-center" element={<HelpCenter />} />
                    <Route path="/job/:id" element={<OfferPage />} />
                    <Route path="/LoginSettings" element={<LoginSettings />} />
                    <Route path="/@me/applications/:id/details" element={<ApplicationUserDetails />} />
                    <Route path="/@me/mynetwork/followers" element={<FriendsList />} />
                  </Route>

                  <Route element={<RoleRoute allowedRoles={["COMPANY"]} />}>
                    <Route path="/feed" element={<FeedPage />} />
                    <Route path="/applications" element={<CompanyApplicationPage />} />
                    <Route path="/company/offers" element={<ListCompanyPage />} />
                    <Route path="/company/offers/:id" element={<CompanyOfferDetailsPage />} />
                    <Route path="/company/dashboard" element={<CompanyDashboard />} />
                    <Route path="/company/settings" element={<CompanySettings />} />
                    <Route path="/company/help-center" element={<HelpCenter />} />
                    <Route path="/company/application/:id/details" element={<ApplicationDetails />} />
                    <Route path="/company/offer/create" element={<CreateOfferPage />} />
                    <Route path="/company/profile" element={<CompanyProfile />} />
                    <Route path="/users/:id" element={<UserProfilePage />} />
                    <Route path="/company/followers" element={<CompanyFollowersPage />} />
                  </Route>
                </Route>
              </Route>
            </Route>

          </Route>

          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </BrowserRouter>
    </MessageProvider>
  );
}

export default AppRoutes;
