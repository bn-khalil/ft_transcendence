import { Link } from "react-router-dom";
import Logo from "../Common/Logo";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--hp-line)] bg-[var(--hp-surface)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-6 px-5 py-8 sm:items-center sm:px-8">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[var(--hp-muted)]">
          <Link className="hover:text-[var(--hp-ink)] hover:underline" to="/find-jobs">Find jobs</Link>
          <Link className="hover:text-[var(--hp-ink)] hover:underline" to="/privacy-policy">Privacy Policy</Link>
          <Link className="hover:text-[var(--hp-ink)] hover:underline" to="/terms-of-service">Terms of Service</Link>
        </nav>
      </div>
    </footer>
  );
}
