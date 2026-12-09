import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sidebarItems, sidebarItemsCompany } from '../../constants/NavItems';

export default function WorkspaceJump({ company = false }: { company?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const settings = company ? '/company/settings' : '/settings';
  const links = [
    ...(company ? sidebarItemsCompany : sidebarItems),
    { name: 'Settings', url: settings },
    { name: 'Help center', url: company ? '/company/help-center' : '/help-center' },
  ].filter(({ name }) => query.trim().toLowerCase().split(/\s+/).every((term) => name.toLowerCase().includes(term)));

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      setQuery('');
      dialog.current?.showModal();
      dialog.current?.querySelector('input')?.focus();
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <>
      <button ref={trigger} type="button" className="hp-jump-trigger" aria-label="Jump to a page" aria-keyshortcuts="Control+k Meta+k"
        onClick={() => { setQuery(''); dialog.current?.showModal(); dialog.current?.querySelector('input')?.focus(); }}>
        <Search size={17} aria-hidden="true" />
        <span className="hidden xl:inline">Jump to a page</span>
      </button>
      <dialog ref={dialog} onClose={() => trigger.current?.focus()} aria-labelledby="workspace-jump-title" className="hp-jump-dialog">
        <div className="flex items-center justify-between gap-3 px-4 pt-3">
          <h2 id="workspace-jump-title" className="text-lg font-bold">Jump to a page</h2>
          <button type="button" className="hp-icon-button" aria-label="Close page search" onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></button>
        </div>
        <form className="flex items-center gap-3 border-b border-[var(--hp-line)] px-4 pb-3" onSubmit={(event) => {
          event.preventDefault();
          if (!links[0]) return;
          dialog.current?.close();
          navigate(links[0].url);
        }}>
          <Search aria-hidden="true" size={18} className="text-[var(--hp-muted)]" />
          <input autoFocus type="search" aria-label="Filter workspace pages" placeholder="Search pages" value={query}
            onChange={(event) => setQuery(event.target.value)} className="hp-input min-w-0 flex-1" />
        </form>
        {links.length ? (
          <ul className="space-y-0.5 px-2 py-2.5">
            {links.map(({ name, url }) => <li key={url}><Link to={url} onClick={() => dialog.current?.close()}
              className="flex min-h-10 items-center justify-between rounded-md px-3 text-sm font-semibold hover:bg-[var(--hp-accent-wash)]">
              {name} <ArrowUpRight size={15} aria-hidden="true" className="text-[var(--hp-muted)]" />
            </Link></li>)}
          </ul>
        ) : <p role="status" className="p-4 text-sm text-[var(--hp-muted)]">No matching pages.</p>}
      </dialog>
    </>
  );
}
