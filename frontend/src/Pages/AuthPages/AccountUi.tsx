import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { ArrowUpRight, BriefcaseBusiness, Building2, Eye, EyeOff, ShieldCheck, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../../Components/Common/Logo";
import type { AccountRole } from "../../network/lib/auth";

import "./account.css";

const accountRoles = [
  {
    value: "USER",
    label: "Job seeker",
    description: "Find roles and track your applications.",
    title: "Find your next role",
    steps: ["Discover jobs", "Apply", "Track your progress"],
    icon: BriefcaseBusiness,
  },
  {
    value: "COMPANY",
    label: "Company",
    description: "Post roles and manage candidates.",
    title: "Build your team",
    steps: ["Post a job", "Review candidates", "Book interviews"],
    icon: Building2,
  },
] as const;

export function AccountShell({
  title, subtitle, children, mode = "signin",
}: { title: string; subtitle?: string; children: ReactNode; mode?: "signin" | "register" | "setup" }) {
  return (
    <div className="hp-account-shell">
      <header className="hp-account-header">
        <div className="hp-account-header-inner">
          <Logo />
          {mode !== "setup" && (
            <Link to="/find-jobs" className="hp-account-browse">
              Browse jobs <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      </header>

      <main className={`hp-account-layout ${mode === "setup" ? "hp-account-layout--setup" : ""}`}>
        <section className="hp-account-form" aria-labelledby="account-heading">
          <div className="hp-account-form-inner">
            <header className="mb-6">
              <h1 id="account-heading" className="hp-heading hp-account-title">{title}</h1>
              {subtitle && <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-[var(--hp-muted)]">{subtitle}</p>}
            </header>
            {children}
          </div>
        </section>

        {mode !== "setup" && (
          <aside className="hp-account-guide">
            <div className="hp-account-guide-inner">
              <h2>Job search and hiring, in one place.</h2>
              <ul className="hp-account-journeys">
                {accountRoles.map(({ value: role, title, steps, icon: Icon }) => (
                  <li key={role} className="hp-account-journey">
                    {mode === "register" && role === "COMPANY" ? (
                      <h3 className="hp-account-guide-link">
                        <span className="hp-account-journey-icon"><Icon size={19} aria-hidden="true" /></span>
                        <span>{title}</span>
                      </h3>
                    ) : (
                      <Link
                        to={role === "USER" ? "/find-jobs" : "/accounts/register"}
                        state={role === "COMPANY" ? { role } : undefined}
                        className="hp-account-guide-link"
                      >
                        <span className="hp-account-journey-icon"><Icon size={19} aria-hidden="true" /></span>
                        <span>{title}</span>
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </Link>
                    )}
                    <ol className="hp-account-journey-steps">
                      {steps.map((step) => <li key={step}>{step}</li>)}
                    </ol>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}

type AccountFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
};

export const AccountField = forwardRef<HTMLInputElement, AccountFieldProps>(function AccountField(
  { id, label, error, type, ...props }, ref,
) {
  const [revealed, setRevealed] = useState(false);
  const description = [props["aria-describedby"], error && `${id}-error`].filter(Boolean).join(" ");
  const isPassword = type === "password";

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[var(--hp-ink)]">{label}</label>
      <div className="relative">
        <input
          {...props}
          id={id}
          ref={ref}
          type={isPassword && revealed ? "text" : type}
          className={`hp-input w-full min-w-0 ${isPassword ? "pr-11" : ""}`}
          aria-invalid={Boolean(error)}
          aria-describedby={description || undefined}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={revealed ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-controls={id}
            onClick={() => setRevealed((visible) => !visible)}
            className="hp-icon-button absolute right-0.5 top-1/2 size-9 -translate-y-1/2"
          >
            {revealed ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-[var(--hp-danger)]">{error}</p>}
    </div>
  );
});

export function AccountTabs({ active }: { active: "profile" | "login" }) {
  const links = [
    { key: "profile", to: "/settings", label: "Profile details", icon: UserRound },
    { key: "login", to: "/LoginSettings", label: "Sign-in and security", icon: ShieldCheck },
  ];

  return (
    <nav aria-label="Settings" className="hp-account-tabs">
      {links.map(({ key, to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          aria-current={active === key ? "page" : undefined}
          className="hp-account-tab"
        >
          <Icon size={16} aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function AccountChoices({
  selected, onSelect, detailed = false,
}: { selected: AccountRole; onSelect: (role: AccountRole) => void; detailed?: boolean }) {
  return (
    <div className={`grid min-w-0 gap-2.5 ${detailed ? "sm:grid-cols-2" : "grid-cols-2"}`}>
      {accountRoles.map(({ value, label, description, icon: Icon }) => (
        <label key={value} className={`hp-account-choice ${detailed ? "hp-account-choice--detailed" : ""}`}>
          <input type="radio" name="role" value={value} checked={selected === value} onChange={() => onSelect(value)} />
          <Icon size={19} aria-hidden="true" />
          <span>{label}</span>
          {detailed && <span className="hp-account-choice-description">{description}</span>}
        </label>
      ))}
    </div>
  );
}

export function AccountDivider({ children }: { children: ReactNode }) {
  return (
    <div className="my-5 flex items-center gap-3 text-sm text-[var(--hp-muted)] before:h-px before:flex-1 before:bg-[var(--hp-line)] after:h-px after:flex-1 after:bg-[var(--hp-line)]">
      {children}
    </div>
  );
}

export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid min-w-0 items-start gap-4 border-b border-[var(--hp-line)] p-5 last:border-b-0 sm:grid-cols-[minmax(7rem,.33fr)_minmax(0,1fr)] sm:p-6">
      <h2 className="text-base font-bold text-[var(--hp-ink)]">{title}</h2>
      <div className="w-full min-w-0">{children}</div>
    </section>
  );
}
