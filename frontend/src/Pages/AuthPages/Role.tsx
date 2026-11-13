
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { getAuthProfile, updateUserRole } from "../../network/lib/auth";
import { getCompanyProfile } from "../../network/lib/company";
import { getUserProfile } from "../../network/lib/user";
import useUserStore from "./userStore";
import Logo from "../../Components/Common/Logo";

const roleOptions = [
  {
    value: "USER",
    label: "Job seeker",
    description: "Find jobs and track your applications.",
  },
  {
    value: "COMPANY",
    label: "Company",
    description: "Post jobs and find candidates.",
  },
  {
    value: "ADMIN",
    label: "Admin",
    description: "Manage platform and post job offers.",
  },
];

export default function Role() {
  const [role, setRole] = useState("USER");
  const [loading, setLoading] = useState(false);
  const setUserValue = useUserStore((state) => state.setUserValue);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const result = await updateUserRole({ role });
      localStorage.setItem("token", result.data.token);

      const auth = await getAuthProfile();
      const currentRole = auth.data.role;

      setUserValue("role", currentRole);

      const profile =
        currentRole === "COMPANY"
          ? await getCompanyProfile(auth.data.id)
          : await getUserProfile();

      const isComplete = profile?.data?.isComplete ?? true;
      setUserValue("isComplete", isComplete);

      if (currentRole === "COMPANY") {
        navigate(
          isComplete ? "/company/dashboard" : "/company/onboarding"
        );
      } else if (currentRole === "ADMIN") {
        navigate("/company/offer/create");
      } else {
        navigate(isComplete ? "/dashboard" : "/form");
      }
    } catch (error) {
      console.error("Failed to update role:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1a1a2e]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-6 sm:px-10">
        <Logo />
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-6 sm:px-10 sm:py-12">
        <div className="mb-8 text-center sm:mb-10">
          <h1 className="text-3xl font-bold tracking-tight">
            Choose your account type
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Select how you want to use HirePath.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {roleOptions.map((option) => (
            <label
              key={option.value}
              className={`cursor-pointer border p-6 ${
                role === option.value
                  ? "border-orange-400 bg-orange-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{option.label}</h2>

                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={role === option.value}
                  onChange={() => setRole(option.value)}
                  className="accent-orange-400"
                />
              </div>

              <p className="mt-2 text-sm text-gray-500">
                {option.description}
              </p>
            </label>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="inline-flex h-12 w-full items-center justify-center gap-3 bg-orange-400 px-7 text-sm font-bold text-white disabled:opacity-50 sm:w-auto sm:min-w-72"
          >
            {loading
              ? "Please wait..."
              : role === "USER"
                ? "Continue as a job seeker"
                : role === "COMPANY"
                  ? "Continue as a company"
                  : "Continue as an admin"}

            <ArrowRight size={18} aria-hidden="true" />
          </button>

          <Link to="/accounts/login" className="text-sm font-medium text-gray-500">
            Back to Login Page
          </Link>
        </div>
      </main>
    </div>
  );
}
