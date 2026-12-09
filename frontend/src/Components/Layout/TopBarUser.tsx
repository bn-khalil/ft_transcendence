import { Menu, UserGroup } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { titles } from '../../constants/NavItems';
import useUserStore from '../../Pages/AuthPages/userStore';
import WorkspaceNotifications from './WorkspaceNotifications';
import WorkspaceJump from './WorkspaceJump';

export default function TopBarUser({ onToggle, isNavigationOpen }: { onToggle: () => void; isNavigationOpen: boolean }) {
  const { pathname } = useLocation();
  const accountId = useUserStore((state) => state.user.id);

  return (
    <header className="hp-workspace-bar">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" onClick={onToggle} className="hp-icon-button shrink-0 lg:hidden!"
          aria-label="Open navigation" aria-expanded={isNavigationOpen} aria-controls="workspace-navigation">
          <Menu size={21} aria-hidden="true" />
        </button>
        <span className="hidden text-sm text-[var(--hp-muted)] sm:inline">Workspace</span>
        <span aria-hidden="true" className="hidden text-sm text-[var(--hp-muted)] sm:inline">/</span>
        <span className="truncate text-sm font-semibold">{titles[pathname] ??
          (pathname.startsWith('/job/') ? 'Job details' : pathname.startsWith('/companies/') ? 'Company profile' : 'Candidate workspace')}</span>
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
        <WorkspaceJump />
        <Link to="/@me/mynetwork/followers" className="hp-icon-button" aria-label="My network">
          <UserGroup size={20} aria-hidden="true" />
        </Link>
        <WorkspaceNotifications accountId={accountId} />
      </div>
    </header>
  );
}
