import { Suspense, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PageLoading from '../Loadings/PageLoading';

type Props = {
  Sidebar: ComponentType<{ isOpen: boolean; onClose: () => void }>;
  TopBar: ComponentType<{ isNavigationOpen: boolean; onToggle: () => void }>;
};

export default function WorkspaceLayout({ Sidebar, TopBar }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const content = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if (content.current) content.current.scrollTop = 0;
  }, [pathname]);

  return (
    <div className="hp-workspace">
      <a href="#workspace-main" className="hp-skip-link"
        onClick={(event) => { event.preventDefault(); content.current?.focus(); }}>Skip to main content</a>
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar isNavigationOpen={isOpen} onToggle={() => setIsOpen((open) => !open)} />
        <main id="workspace-main" ref={content} tabIndex={-1} className="hp-workspace-content min-h-0 flex-1 overflow-y-auto">
          <Suspense fallback={<PageLoading />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}
