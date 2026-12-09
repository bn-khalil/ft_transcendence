import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import UpdateEmail from "./UpdateEmail";
import UpdatePassword from "./UpdatePassword";
import { deleteUser, getAuthProfile } from "../../network/lib/auth";
import UpdateUserName from "./UpdateUserName";
import ConfirmationDialog from "../../Components/Common/ConfirmationDialog";
import useUserStore from "./userStore";
import { AccountTabs } from "./AccountUi";
import { accountError } from "./accountError";
import { clearAccountSession } from "./accountSession";

export default function LoginSettings() {
  const [show, setShow] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const user = useUserStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    void getAuthProfile().then(({ data }) => {
      if (!active) return;
      if (!data?.id) throw new Error("Account information is unavailable.");
      const { email, username, gAuth } = data;
      useUserStore.setState(({ user }) => ({ user: { ...user, email, username, gAuth } }));
      setStatus("ready");
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [attempt]);

  function logout() {
    clearAccountSession();
    navigate("/accounts/login", { replace: true });
  }

  async function removeUser() {
    setShow(false);
    setRemoving(true);
    setErrorMessage("");
    try {
      await deleteUser();
      logout();
    } catch (error) {
      setErrorMessage(accountError(error, "Couldn’t delete your account. Please try again."));
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9">
      <header className="mb-5 sm:mb-6">
        <h1 className="hp-heading">Account settings</h1>
        <p className="mt-2 text-sm text-[var(--hp-muted)]">Manage how you sign in to HirePath.</p>
      </header>
      <AccountTabs active="login" />
      {status === "loading" && <div role="status" className="hp-panel mt-5 p-5"><span className="sr-only">Loading sign-in details</span><div aria-hidden="true" className="hp-skeleton h-28" /></div>}
      {status === "error" && (
        <div className="hp-panel mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
          <p role="alert" className="text-sm text-[var(--hp-danger)]">Couldn’t load your sign-in details.</p>
          <button type="button" className="hp-secondary" onClick={() => { setStatus("loading"); setAttempt((value) => value + 1); }}>Try again</button>
        </div>
      )}
      {status === "ready" && (
        <div className="hp-panel mt-5 overflow-hidden rounded-2xl">
          <UpdateUserName />
          {user.gAuth ? (
            <section className="flex items-start gap-3 p-5 sm:p-6">
              <ShieldCheck size={21} className="mt-0.5 shrink-0 text-[var(--hp-accent-ink)]" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="text-base font-bold">Google sign-in</h2>
                <p className="mt-1 wrap-anywhere text-sm text-[var(--hp-muted)]">{user.email}</p>
                <p className="mt-1 text-sm text-[var(--hp-muted)]">Manage your email and password in your Google Account.</p>
              </div>
            </section>
          ) : <><UpdateEmail /><UpdatePassword /></>}
        </div>
      )}

      <section className="hp-panel mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-6">
        <h2 className="text-base font-bold">Manage your account</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={logout} className="hp-secondary">Sign out</button>
          <button type="button" disabled={removing} onClick={() => setShow(true)} className="inline-flex min-h-10 items-center rounded-md border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50">
            {removing ? "Deleting…" : "Delete account"}
          </button>
        </div>
        {errorMessage && <p role="alert" className="w-full text-sm text-red-700">{errorMessage}</p>}
      </section>

      {show && (
        <ConfirmationDialog
          title="Delete account"
          message="Are you sure you want to delete your account? This action cannot be undone."
          onConfirm={removeUser}
          onCancel={() => setShow(false)}
        />
      )}
    </div>
  );
}
