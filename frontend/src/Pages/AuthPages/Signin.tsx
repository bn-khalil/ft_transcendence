import { useForm } from "react-hook-form";
import { signin } from "../../network/lib/auth";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BACK_URL } from "./global";
import { AccountDivider, AccountField, AccountShell } from "./AccountUi";
import { accountError } from "./accountError";
import { accountDestination, applyAccountSession, clearAccountSession, readAccountSession } from "./accountSession";
import { candidateJobReturn, consumeCandidateJobReturn, rememberCandidateJobReturn } from "../../utils/jobReturn";

const schema = z.object({
  email: z.string().trim().email("Invalid email").min(6, "Minimum 6 characters").max(30, "Max 30 characters"),
  password: z.string().trim().min(8, "Minimum 8 characters").max(20, "Max 20 characters"),
});

export default function Signin() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [search] = useSearchParams();
  const jobReturn = candidateJobReturn(search);
  const registeredEmail = typeof state?.registeredEmail === "string" ? state.registeredEmail : "";
  const { register, formState: { errors, isSubmitting }, handleSubmit, setError } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema), defaultValues: { email: registeredEmail, password: "" },
  });

  async function onSubmit(data: z.infer<typeof schema>) {
    let token: string;
    try {
      const response = await signin(data);
      token = response.data.token;
    } catch (error) {
      setError("root", { message: accountError(error, "Couldn’t sign in. Please try again.") });
      return;
    }

    localStorage.setItem("token", token);
    try {
      const session = await readAccountSession();
      if (jobReturn) rememberCandidateJobReturn(search);
      const target = session.isComplete || session.role === "COMPANY" ? consumeCandidateJobReturn() : undefined;
      applyAccountSession(session);
      navigate(accountDestination(session, target), { replace: true });
    } catch (error) {
      if (localStorage.getItem("token") === token) clearAccountSession();
      setError("root", { message: accountError(error, "Couldn’t load your profile. Please try again.") });
    }
  }

  return (
    <AccountShell title={jobReturn ? "Sign in to apply" : "Sign in"}>
      {registeredEmail && <p role="status" className="mb-4 rounded-md bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">Your account is ready. Sign in to continue.</p>}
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

      <AccountDivider>or sign in with email</AccountDivider>

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        <AccountField {...register("email")} id="email" label="Email address" type="email" autoComplete="email" error={errors.email?.message} />
        <AccountField {...register("password")} id="password" label="Password" type="password" autoComplete="current-password" error={errors.password?.message} />
        {errors.root?.message && <p role="alert" className="text-sm text-red-700">{errors.root.message}</p>}
        <button type="submit" className="hp-primary mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-sm text-[var(--hp-muted)]">
        New to HirePath? <Link to={jobReturn ? `/accounts/register?returnTo=${encodeURIComponent(jobReturn)}` : "/accounts/register"} className="font-bold text-[var(--hp-accent-ink)] hover:underline">Create an account</Link>
      </p>
    </AccountShell>
  );
}
