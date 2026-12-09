import { Briefcase, Menu, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import useCompanyStore from '../../Pages/AuthPages/Companystore';
import WorkspaceNotifications from './WorkspaceNotifications';
import WorkspaceJump from './WorkspaceJump';

export default function TopBarCompany({ onToggle, isNavigationOpen }: { onToggle: () => void; isNavigationOpen: boolean }) {
  const company = useCompanyStore((state) => state.company);

  return (
    <header className="hp-workspace-bar">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" onClick={onToggle} className="hp-icon-button shrink-0 lg:hidden!"
          aria-label="Open navigation" aria-expanded={isNavigationOpen} aria-controls="workspace-navigation">
          <Menu size={21} aria-hidden="true" />
        </button>
        <div className="flex min-w-0 items-center gap-2.5">
          {company.logoUrl ? <img src={company.logoUrl} alt="" className="hidden size-8 shrink-0 rounded-md border border-[var(--hp-line)] object-cover min-[375px]:block" />
            : <Briefcase size={18} className="hidden shrink-0 text-[var(--hp-accent-ink)] min-[375px]:block" aria-hidden="true" />}
          <span className="truncate text-sm font-semibold">{company.name || 'Company workspace'}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
        <WorkspaceJump company />
        <WorkspaceNotifications companyId={company.id} />
        <Link to="/company/offer/create" className="hp-primary">
          <Plus size={17} aria-hidden="true" /><span className="hidden sm:inline">Post a job</span><span className="sm:hidden">Post job</span>
        </Link>
      </div>
    </header>
  );
}
