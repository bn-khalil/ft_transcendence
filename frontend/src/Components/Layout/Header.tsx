import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import Logo from "../Common/Logo";

const navLink = "rounded-md px-3 py-2 text-sm font-semibold text-[var(--hp-muted)] hover:bg-[var(--hp-canvas)] hover:text-[var(--hp-ink)] aria-[current=page]:text-[var(--hp-accent-ink)]";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--hp-line)] bg-[var(--hp-surface)]"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          setIsOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <nav aria-label="Main navigation" className="mx-auto flex min-h-17 max-w-7xl items-center justify-between gap-3 px-5 py-3 sm:gap-5 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Logo />
        <div className="hidden items-center gap-2 md:flex">
          <NavLink to="/find-jobs" className={navLink}>Find jobs</NavLink>
          <Link to="/#for-employers" className={navLink}>For employers</Link>
        </div>

        <div className="hidden items-center justify-self-end gap-2 md:flex">
          <Link className={navLink} to="/accounts/login">Sign in</Link>
          <Link className="hp-primary" to="/accounts/register">Create account</Link>
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          <NavLink to="/find-jobs" onClick={() => setIsOpen(false)} className={`${navLink} inline-flex min-h-11 items-center whitespace-nowrap px-2`}>Find jobs</NavLink>
          <button
            ref={menuButton}
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="public-menu"
            onClick={() => setIsOpen((open) => !open)}
            className="hp-secondary size-11 !p-0"
          >
            {isOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <nav aria-label="Account and employer" id="public-menu" hidden={!isOpen} className="grid gap-2 border-t border-[var(--hp-line)] px-5 py-4 sm:px-8 md:hidden">
        <Link className={navLink} to="/#for-employers" onClick={() => setIsOpen(false)}>For employers</Link>
        <Link className={navLink} to="/accounts/login" onClick={() => setIsOpen(false)}>Sign in</Link>
        <Link className="hp-primary justify-self-start" to="/accounts/register" onClick={() => setIsOpen(false)}>Create account</Link>
      </nav>
    </header>
  );
}
