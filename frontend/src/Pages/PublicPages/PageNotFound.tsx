import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../../Components/Common/Logo";
import useUserStore from "../AuthPages/userStore";

export default function PageNotFound() {
  const role = useUserStore((state) => state.user.role);
  const signedIn = Boolean(localStorage.getItem("token"));
  const home = signedIn && role === "COMPANY" ? "/company/dashboard" : signedIn && role === "USER" ? "/home" : "/";
  const hasPreviousPage = Number(window.history.state?.idx) > 0;

  return (
    <div className="min-h-screen bg-[var(--hp-canvas)]">
      <header className="mx-auto max-w-7xl px-5 py-5 sm:px-8"><Logo /></header>
      <main className="mx-auto flex max-w-7xl flex-col items-start px-5 py-16 sm:px-8 sm:py-24">
        <h1 className="hp-heading border-l-[3px] border-[var(--hp-accent)] pl-4 text-4xl sm:pl-6 sm:text-6xl">Page not found</h1>
        <p className="mt-4 max-w-md leading-7 text-[var(--hp-muted)]">The link may be out of date, or the page may have moved.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to={home} className="hp-primary gap-2">Back to home <ArrowUpRight size={16} aria-hidden="true" /></Link>
          {hasPreviousPage && <button type="button" onClick={() => window.history.back()} className="hp-secondary gap-2"><ArrowLeft size={16} aria-hidden="true" /> Previous page</button>}
        </div>
      </main>
    </div>
  );
}
