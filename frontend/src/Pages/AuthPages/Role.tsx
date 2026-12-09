import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { updateUserRole, type AccountRole } from "../../network/lib/auth";
import { consumeCandidateJobReturn } from "../../utils/jobReturn";
import { AccountChoices, AccountShell } from "./AccountUi";
import { accountError } from "./accountError";
import { accountDestination, applyAccountSession, clearAccountSession, readAccountSession } from "./accountSession";

export default function Role() {
  const [role, setRole] = useState<AccountRole>("USER");
  const [roleSaved, setRoleSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");
    try {
      if (!roleSaved) {
        const { data } = await updateUserRole({ role });
        localStorage.setItem("token", data.token);
        setRoleSaved(true);
      }

      const session = await readAccountSession();
      if (!session.role) throw new Error("Account type is unavailable.");
      const target = session.isComplete || session.role === "COMPANY" ? consumeCandidateJobReturn() : undefined;
      applyAccountSession(session);
      navigate(accountDestination(session, target), { replace: true });
    } catch (error) {
      setError(accountError(error, "Couldn’t finish setting up your account. Please try again."));
      setLoading(false);
    }
  }

  return (
    <AccountShell mode="setup" title="Choose your account type" subtitle="Choose the workspace that matches what you want to do.">
      <form onSubmit={handleSubmit}>
        <fieldset disabled={loading || roleSaved}>
          <legend className="sr-only">Account type</legend>
          <AccountChoices selected={role} onSelect={setRole} detailed />
        </fieldset>

        {error && <p role="alert" className="mt-4 text-sm text-[var(--hp-danger)]">{error}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <button type="submit" disabled={loading} className="hp-primary">
            {loading ? "Setting up…" : roleSaved ? "Try again" : "Continue"} <ArrowRight size={17} aria-hidden="true" />
          </button>
          <Link to="/accounts/login" replace onClick={clearAccountSession} className="text-sm font-semibold text-[var(--hp-muted)] hover:underline">Back to sign in</Link>
        </div>
      </form>
    </AccountShell>
  );
}
