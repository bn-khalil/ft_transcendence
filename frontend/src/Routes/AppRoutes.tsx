import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import LegalPage from "../Pages/PublicPages/LegalPage";
import SearchOfferPage from "../Pages/OfferPages/SearchOfferPage.tsx";
import LandingPage from "../Pages/PublicPages/LandingPage.tsx";
import PageNotFound from "../Pages/PublicPages/PageNotFound.tsx";
import MainLayoutNavbar from "../Components/Layout/MainLayoutNavbar.tsx";
import OfferPage from "../Pages/OfferPages/OfferPage.tsx";
import Signin from "../Pages/AuthPages/Signin.tsx";
import Signup from "../Pages/AuthPages/Signup.tsx";
import Gettoken from "../Pages/AuthPages/Gettoken.tsx";
import ProfileSettings from "../Pages/AuthPages/ProfileSettings.tsx";
import LoginSettings from "../Pages/AuthPages/LoginSettings.tsx";
import UserApplicationPage from "../Pages/ApplicationPages/UserApplicationPage.tsx";
import JobSeekerDashboard from "../Pages/ApplicationPages/JobSeekerDashboard.tsx";
import UserLayout from "../Components/Layout/UserLayout.tsx";
import CompanyLayout from "../Components/Layout/CompanyLayout.tsx";
import CompanyApplicationPage from "../Pages/ApplicationPages/CompanyApplicationPage.tsx";
import ListCompanyPage from "../Pages/OfferPages/ListCompanyPage.tsx";
import ApplicationDetails from "../Pages/ApplicationPages/ApplicationDetails.tsx";
import CreateOfferPage from "../Pages/OfferPages/CreateOfferPage.tsx";
import CompanyOfferDetailsPage from "../Pages/OfferPages/CompanyOfferDetailsPage.tsx";
import { MessageProvider } from "../context/MessageContext.tsx";
import HelpCenter from "../Pages/PublicPages/HelpSecter.tsx";
import Form from "../Pages/AuthPages/Form.tsx";
import UserProfilePage from "../Pages/UserProfilePage/UserProfilePage.tsx";
import MessagesPage from "../Pages/MessagesPage/MessagesPage.tsx";
import Role from "../Pages/AuthPages/Role.tsx";
import CompaniesPage from "../Pages/CompanyPages/CompaniesPage.jsx";
import CompanyProfile from "../Pages/CompanyPages/CompanyProfile.jsx";
import PublicCompanyProfile from "../Pages/CompanyPages/PublicCompanyProfile.jsx";
import CompanySettings from "../Pages/CompanyPages/CompanySettings.jsx";
import { CompanyProvider } from "../Pages/CompanyPages/CompanyProvider.jsx";
import CompanyDashboard from "../Pages/CompanyPages/CompanyDashboard.jsx";
import ApplicationUserDetails from "../Pages/ApplicationPages/ApplicationUserDetails.tsx";
import FeedPage from "../Pages/FeedPage/FeedPage";
import PostDetailPage from "../Pages/FeedPage/PostDetailPage";
import useUserStore from "../Pages/AuthPages/userStore.ts";
import { getAuthProfile } from "../network/lib/auth.ts";
import ChatProvider from "../context/ChatProvider.tsx";
import FriendsList from "../Sections/ApplicationSections/FriendsList.tsx";
import CompanyFollowersPage from "../Sections/ApplicationSections/CompanyFollowersPage.tsx";

interface RoleRouteProps {
  allowedRoles: string[];
  checkComplete?: boolean;
}

function RoleRoute({ allowedRoles, checkComplete = true }: RoleRouteProps) {
  let navigate = useNavigate();
  getAuthProfile()
    .then(() => {})
    .catch(() => {
      localStorage.removeItem("token");
      localStorage.removeItem("user-storage");
      localStorage.removeItem("company-storage");
      navigate("/accounts/login");
    });

  const token = localStorage.getItem("token");
  const user = useUserStore((state) => state.user);

  if (!token) {
    return <Navigate to="/accounts/login" replace />;
  }

  if (!allowedRoles.includes(user.role) && user.role == "USER") {
    return <Navigate to="/home" replace />;
  }

  if (!allowedRoles.includes(user.role) && user.role == "COMPANY") {
    return <Navigate to="/company/dashboard" replace />;
  }

  if (checkComplete && !user.isComplete) {
    if (user.role === "COMPANY") {
      return <Navigate to="/company/onboarding" replace />;
    }

    if (user.role === "USER") {
      return <Navigate to="/form" replace />;
    }
  }

  return <Outlet />;
}

function FormRoute() {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/accounts/login" replace />;

  const user = useUserStore((state) => state.user);

  if (user.isComplete) {
    if (user.role === "COMPANY") {
      return <Navigate to="/company/dashboard" replace />;
    }

    if (user.role === "USER") {
      return <Navigate to="/home" replace />;
    }
  }

  return <Outlet />;
}

function RoleRoute1() {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/accounts/login" replace />;
  const user = useUserStore((state) => state.user);

  if (user.role === "COMPANY") {
    return <Navigate to="/company/dashboard" replace />;
  }

  if (user.role === "USER") {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}

function ProtectedSignin() {
  const user = useUserStore((state) => state.user);

  const token = localStorage.getItem("token");

  if (!token) return <Outlet />;

  if (user.role === "COMPANY") {
    return <Navigate to="/company/dashboard" replace />;
  }

  if (user.role === "USER") {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}

function SmartCompanyProvider() {
  const user = useUserStore((state) => state.user);
  if (user.role === "COMPANY") return <CompanyProvider />;
  return <Outlet />;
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

          <Route element={<ProtectedSignin />}>
            <Route path="/accounts/login" element={<Signin />} />
            <Route path="/accounts/register" element={<Signup />} />
            <Route path="/gettoken" element={<Gettoken />} />

            <Route element={<MainLayoutNavbar />}>
              <Route index element={<LandingPage />} />
              <Route
                path="/find-jobs"
                element={<SearchOfferPage exetantions={true} />}
              />
              <Route path="/offer/:id" element={<OfferPage />} />
            </Route>
          </Route>


          <Route element={<FormRoute />}>
            <Route path="/form" element={<Form />} />
          </Route>

          <Route element={<RoleRoute1 />}>
            <Route path="/role" element={<Role />} />
          </Route>

          <Route
            element={
              <RoleRoute
                allowedRoles={["USER", "COMPANY"]}
                checkComplete={false}
              />
            }
          >
            <Route element={<SmartCompanyProvider />}>
              <Route element={<RoleRoute allowedRoles={["USER", "COMPANY"]} />}>
                <Route element={<ChatProvider />}>
                  <Route element={<RoleBasedLayout />}>
                    <Route path="/posts/:id" element={<PostDetailPage />} />
                  </Route>
                </Route>
              </Route>
            </Route>
          </Route>

          <Route element={<RoleRoute allowedRoles={["USER"]} />}>
            <Route element={<ChatProvider />}>
              <Route element={<UserLayout />}>
                <Route path="/home" element={<FeedPage />} />
                <Route path="/@me/dashboard" element={<JobSeekerDashboard />} />
                <Route
                  path="/@me/applications"
                  element={<UserApplicationPage />}
                />
                <Route
                  path="/jobs"
                  element={<SearchOfferPage className="xl:w-[90%]" />}
                />
                <Route path="/companies" element={<CompaniesPage />} />
                <Route
                  path="/companies/:companyId"
                  element={<PublicCompanyProfile />}
                />
                <Route path="/@me/chats" element={<MessagesPage />} />
                <Route path="/@me/profile" element={<UserProfilePage />} />
                <Route
                  path="/users/:id/profile"
                  element={<UserProfilePage />}
                />
                <Route path="/settings" element={<ProfileSettings />} />
                <Route path="/help-center" element={<HelpCenter />} />
                <Route path="/job/:id" element={<OfferPage />} />
                <Route path="/LoginSettings" element={<LoginSettings />} />
                <Route
                  path="/@me/applications/:id/details"
                  element={<ApplicationUserDetails />}
                />
                <Route
                  path="/@me/mynetwork/followers"
                  element={<FriendsList />}
                />
              </Route>
            </Route>
          </Route>

          <Route
            element={
              <RoleRoute allowedRoles={["COMPANY"]} checkComplete={false} />
            }
          >
            <Route element={<CompanyProvider />}>
              <Route element={<ChatProvider />}>
                <Route element={<FormRoute />}>
                  <Route
                    path="/company/onboarding"
                    element={<CompanySettings />}
                  />
                </Route>
                <Route element={<RoleRoute allowedRoles={["COMPANY"]} />}>
                  <Route element={<CompanyLayout />}>
                    <Route path="/feed" element={<FeedPage />} />
                    <Route
                      path="/applications"
                      element={<CompanyApplicationPage />}
                    />
                    <Route
                      path="/company/offers"
                      element={<ListCompanyPage />}
                    />
                    <Route
                      path="/company/offers/:id"
                      element={<CompanyOfferDetailsPage />}
                    />
                    <Route
                      path="/company/dashboard"
                      element={<CompanyDashboard />}
                    />
                    <Route path="/company/chats" />
                    <Route
                      path="/company/settings"
                      element={<CompanySettings />}
                    />
                    <Route
                      path="/company/help-center"
                      element={<HelpCenter />}
                    />
                    <Route
                      path="/company/application/:id/details"
                      element={<ApplicationDetails />}
                    />
                    <Route
                      path="/company/offer/create"
                      element={<CreateOfferPage />}
                    />
                    <Route
                      path="/company/profile"
                      element={<CompanyProfile />}
                    />
                    <Route path="/users/:id" element={<UserProfilePage />} />
                    <Route
                      path="/company/followers"
                      element={<CompanyFollowersPage />}
                    />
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
