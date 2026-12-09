import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { consumeCandidateJobReturn } from "../../utils/jobReturn";
import { AccountShell } from "./AccountUi";
import { accountDestination, applyAccountSession, clearAccountSession, readAccountSession } from "./accountSession";

export default function Gettoken() {
  const navigate = useNavigate();
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token"));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!token) return;

    let active = true;
    window.history.replaceState(window.history.state, "", window.location.pathname);
    localStorage.setItem("token", token);

    void readAccountSession().then((session) => {
      if (!active || localStorage.getItem("token") !== token) return;
      const target = session.isComplete || session.role === "COMPANY" ? consumeCandidateJobReturn() : undefined;
      applyAccountSession(session);
      navigate(accountDestination(session, target), { replace: true });
    }).catch(() => {
      if (!active || localStorage.getItem("token") !== token) return;
      clearAccountSession();
      setFailed(true);
    });

    return () => { active = false; };
  }, [navigate, token]);

  if (!token || failed) {
    return (
      <AccountShell mode="setup" title="Google sign-in unavailable" subtitle="Return to sign in and start a new Google sign-in.">
        <Link to="/accounts/login" replace className="hp-primary">Back to sign in</Link>
      </AccountShell>
    );
  }

  return (
    <AccountShell mode="setup" title="Signing in">
      <p role="status" className="text-sm text-[var(--hp-muted)]">Getting your HirePath account ready…</p>
    </AccountShell>
  );
}
