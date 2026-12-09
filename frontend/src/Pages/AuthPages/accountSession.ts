import { getAuthProfile } from "../../network/lib/auth";
import { getCompanyProfile } from "../../network/lib/company";
import { getUserProfile } from "../../network/lib/user";
import type { UserObject } from "../../Services/Types";
import useCompanyStore from "./Companystore";
import useUserStore from "./userStore";

type AuthProfile = Awaited<ReturnType<typeof getAuthProfile>>["data"];
type CompanyProfile = ReturnType<typeof useCompanyStore.getState>["company"];
type AccountSession =
  | { account: AuthProfile; role: "USER"; isComplete: boolean; profile: UserObject }
  | { account: AuthProfile; role: "COMPANY"; isComplete: boolean; company: CompanyProfile }
  | { account: AuthProfile; role: ""; isComplete: false };

export async function readAccountSession(): Promise<AccountSession> {
  const { data: account } = await getAuthProfile();
  if (!account?.id) throw new Error("Account information is unavailable.");

  if (account.role === "USER") {
    const { data: profile } = await getUserProfile();
    if (!profile?.id) throw new Error("Candidate profile is unavailable.");
    return { account, role: "USER", isComplete: profile.isComplete, profile };
  }

  if (account.role === "COMPANY") {
    const { data: company } = await getCompanyProfile();
    if (!company?.id) throw new Error("Company profile is unavailable.");
    return { account, role: "COMPANY", isComplete: company.isComplete, company };
  }

  return { account, role: "", isComplete: false };
}

export function candidateProfileFields(profile: UserObject) {
  return {
    id: profile.id,
    firstname: profile.firstname ?? "",
    lastname: profile.lastname ?? "",
    gender: profile.gender ?? "",
    date: profile.date ?? "",
    number: profile.number ?? "",
    image: profile.image ?? "",
    headline: profile.headline ?? "",
    location: profile.location ?? "",
    isComplete: profile.isComplete,
  };
}

export function applyAccountSession(session: AccountSession) {
  const blankUser = useUserStore.getInitialState().user;
  const blankCompany = useCompanyStore.getInitialState().company;
  const { account, role, isComplete } = session;

  useCompanyStore.setState({ company: role === "COMPANY" ? { ...blankCompany, ...session.company } : blankCompany });
  useUserStore.setState({
    user: {
      ...blankUser,
      email: account.email,
      username: account.username,
      gAuth: account.gAuth,
      ...(role === "USER" ? candidateProfileFields(session.profile) : {}),
      id: role === "USER" ? session.profile.id : role === "COMPANY" ? session.company.id : "",
      role,
      isComplete,
    },
  });
}

export function clearAccountSession() {
  localStorage.removeItem("token");
  useUserStore.setState(useUserStore.getInitialState());
  useCompanyStore.setState(useCompanyStore.getInitialState());
  useUserStore.persist.clearStorage();
  useCompanyStore.persist.clearStorage();
}

export function accountDestination({ role, isComplete }: Pick<AccountSession, "role" | "isComplete">, candidateReturn?: string) {
  if (role === "USER") return isComplete ? (candidateReturn ?? "/home") : "/form";
  if (role === "COMPANY") return isComplete ? "/company/dashboard" : "/company/onboarding";
  return "/role";
}
