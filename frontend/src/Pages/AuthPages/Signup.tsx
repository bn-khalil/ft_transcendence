import { useState } from "react";
import { useForm } from "react-hook-form";
import { signup, type AccountRole } from "../../network/lib/auth";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BACK_URL } from "./global";
import { AccountChoices, AccountDivider, AccountField, AccountShell } from "./AccountUi";
import { accountError } from "./accountError";
import { candidateJobReturn, rememberCandidateJobReturn } from "../../utils/jobReturn";

const schema = z.object({
  username: z.string().trim().min(4, "Minimum 4 characters").max(20, "Max 20 characters"),
  email: z.string().trim().email("Invalid email").min(6, "Minimum 6 characters").max(30, "Max 30 characters"),
  password: z.string().trim().min(8, "Minimum 8 characters").max(20, "Max 20 characters"),
});

export default function Signup() {
  const { register, formState: { errors, isSubmitting }, handleSubmit, setError } = useForm({ resolver: zodResolver(schema) });
  const { state } = useLocation();
  const [role, setRole] = useState<AccountRole>(state?.role === "COMPANY" ? "COMPANY" : "USER");
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const jobReturn = candidateJobReturn(search);
  const signInPath = jobReturn ? `/accounts/login?returnTo=${encodeURIComponent(jobReturn)}` : "/accounts/login";

  async function onSubmit(data: z.infer<typeof schema>) {
    try {
      await signup({ ...data, role });
      navigate(signInPath, { replace: true, state: { registeredEmail: data.email } });
    } catch (error) {
      const message = accountError(error, "Couldn’t create your account. Please try again.");
      const errorField = message.toLowerCase().includes("email") ? "email"
        : message.toLowerCase().includes("username") ? "username" : "root";
      setError(errorField, { message }, { shouldFocus: errorField !== "root" });
    }
  }

  return (
    <AccountShell mode="register" title="Create an account">
      <button
        type="button"
        className="hp-secondary w-full gap-2.5"
        disabled={isSubmitting}
        onClick={() => {
          if (jobReturn) rememberCandidateJobReturn(search);
          window.location.assign(`${BACK_URL}/auth/google`);
        }}
      >
        <FcGoogle size={20} aria-hidden="true" />
        Continue with Google
      </button>

      <AccountDivider>or sign up with email</AccountDivider>

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        <fieldset className="min-w-0" disabled={isSubmitting}>
          <legend className="mb-1.5 text-sm font-semibold">Account type</legend>
          <AccountChoices selected={role} onSelect={setRole} />
        </fieldset>
        <AccountField {...register("username")} id="username" label="Username" autoComplete="username" error={errors.username?.message} />
        <AccountField {...register("email")} id="email" label="Email address" type="email" autoComplete="email" error={errors.email?.message} />
        <AccountField {...register("password")} id="password" label="Password" type="password" autoComplete="new-password" aria-describedby="register-password-hint" error={errors.password?.message} />
        <p id="register-password-hint" className="-mt-2 text-xs text-[var(--hp-muted)]">Use 8–20 characters.</p>
        {errors.root?.message && <p role="alert" className="text-sm text-red-700">{errors.root.message}</p>}
        <button type="submit" className="hp-primary mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-sm text-[var(--hp-muted)]">
        Already registered? <Link to={signInPath} className="font-bold text-[var(--hp-accent-ink)] hover:underline">Sign in</Link>
      </p>
      <p className="mt-3 text-xs leading-5 text-[var(--hp-muted)]">
        By continuing, you agree to the{" "}
        <a href="/terms-of-service" target="_blank" rel="noreferrer" className="underline">Terms of Service</a>{" "}
        and <a href="/privacy-policy" target="_blank" rel="noreferrer" className="underline">Privacy Policy</a>.
      </p>
    </AccountShell>
  );
}
