import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronRight, CircleHelp, Settings, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import Logo from '../Common/Logo';

type WorkspaceSidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  links: { name: string; url: string; icon: ReactNode }[];
  settings: string;
  help: string;
  profile: { name: string; detail: string; image: string; url: string };
  hasUnreadMessages?: boolean;
};

export default function WorkspaceSidebar({ isOpen, onClose, links, settings, help, profile, hasUnreadMessages }: WorkspaceSidebarProps) {
  const sidebar = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen || !closeButton.current?.getClientRects().length) return;
    const trigger = document.activeElement;
    closeButton.current.focus();
    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <button type="button" className="fixed inset-0 z-40 bg-[var(--hp-workspace-rail)]/45 lg:hidden" onClick={onClose}
          aria-label="Close navigation" tabIndex={-1} />
      )}
      <aside ref={sidebar} id="workspace-navigation" aria-label="Workspace navigation"
        className={`hp-sidebar flex h-full w-56 shrink-0 flex-col xl:w-60 ${isOpen ? 'max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:shadow-[var(--hp-elevation-menu)]' : 'max-lg:hidden'}`}
        onKeyDown={(event) => {
          if (!isOpen || !closeButton.current?.getClientRects().length) return;
          if (event.key === 'Escape') onClose();
          if (event.key !== 'Tab') return;
          const controls = Array.from(sidebar.current?.querySelectorAll<HTMLElement>('a[href], button') ?? []);
          const first = controls[0];
          const last = controls.at(-1);
          if (event.shiftKey && event.target === first && last) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && event.target === last && first) {
            event.preventDefault();
            first.focus();
          }
        }}>
        <div className="mx-4 flex h-[4.125rem] shrink-0 items-center justify-between border-b border-[var(--hp-sidebar-line)] px-1">
          <Logo onClick={onClose} />
          <button ref={closeButton} type="button" className="hp-icon-button lg:hidden!" onClick={onClose} aria-label="Close navigation">
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Primary" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pt-4 pb-2">
          <ul className="space-y-1">
            {links.map(({ name, url, icon }) => (
              <li key={url}>
                <NavLink to={url} onClick={onClose} className="hp-nav-link">
                  <span className="hp-nav-icon" aria-hidden="true">{icon}</span>
                  <span>{name}</span>
                  {url === '/@me/chats' && hasUnreadMessages && (
                    <span role="img" aria-label="Unread messages" className="ml-auto size-2 rounded-full bg-[var(--hp-rail-accent)]" />
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <ul className="mt-auto space-y-1 border-t border-[var(--hp-sidebar-line)] pt-2">
            <li>
              <NavLink to={settings} onClick={onClose} className="hp-nav-link">
                <span className="hp-nav-icon" aria-hidden="true"><Settings /></span>Settings
              </NavLink>
            </li>
            <li>
              <NavLink to={help} onClick={onClose} className="hp-nav-link">
                <span className="hp-nav-icon" aria-hidden="true"><CircleHelp /></span>Help Center
              </NavLink>
            </li>
          </ul>
        </nav>
        <div className="shrink-0 px-3 pb-3">
          <NavLink to={profile.url} onClick={onClose} className="hp-sidebar-profile flex min-w-0 items-center gap-2.5 rounded-md p-2">
            <img src={profile.image} alt="" className="size-9 shrink-0 rounded-md border border-[var(--hp-sidebar-line)] object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{profile.name}</span>
              <span className="block truncate text-xs text-[var(--hp-rail-muted)]">{profile.detail}</span>
            </span>
            <ChevronRight size={15} className="shrink-0 text-[var(--hp-rail-muted)]" aria-hidden="true" />
          </NavLink>
        </div>
      </aside>
    </>
  );
}
