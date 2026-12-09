import { useEffect, useId, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, Briefcase, UserCheck, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useChat } from '../../context/useChat';
import type { AppNotification } from '../../Services/Types';
import { getCompanyById } from '../../Services/CompanyService';
import { getUserProfileWithID } from '../../network/lib/user';
import { axiosClient } from '../../network/apiClient';
import { timeAgo } from '../../utils/timeUtils';

const notificationIcons = {
  FOLLOW: UserPlus,
  FOLLOW_REQUEST: UserPlus,
  CONNECTION_ACCEPTED: UserCheck,
  CREATE_OFFER: Briefcase,
};

function NotificationRow({ item, onOpen }: { item: AppNotification; onOpen: () => void }) {
  const { actorId, type, readAt, message, createdAt } = item;
  const unread = readAt === null;
  const isCompanyActor = type === 'CREATE_OFFER';
  const { data: actorName } = useQuery({
    queryKey: ['notification-actor', actorId, isCompanyActor],
    enabled: Boolean(actorId),
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async () => {
      if (isCompanyActor) {
        const { data } = await getCompanyById(actorId);
        return data.name;
      }
      const { data } = await getUserProfileWithID({ id: actorId });
      return [data.firstname, data.lastname].filter(Boolean).join(' ') || data.username || '';
    },
  });
  const Icon = notificationIcons[type as keyof typeof notificationIcons] ?? Bell;

  return (
    <li>
      <button type="button" onClick={onOpen}
        className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--hp-canvas)] focus-visible:outline-offset-[-2px] ${unread ? 'bg-[var(--hp-accent-wash)]' : ''}`}>
        <span className={`grid size-9 shrink-0 place-items-center rounded-md ${unread ? 'bg-white text-[var(--hp-accent-ink)]' : 'bg-[var(--hp-canvas)] text-[var(--hp-muted)]'}`}>
          <Icon size={17} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 break-words text-sm">
          {actorName && <strong className="block">{actorName}</strong>}
          {message}
          <time dateTime={createdAt} className="mt-1 block text-xs text-[var(--hp-muted)]">{timeAgo(createdAt)}</time>
        </span>
        {unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-global"><span className="sr-only">Unread</span></span>}
      </button>
    </li>
  );
}

export default function WorkspaceNotifications({ companyId, accountId }: { companyId?: string; accountId?: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { client, socketConnected } = useChat();
  const { data: items = [], isPending, isError, refetch } = useQuery({
    queryKey: ['workspace-notifications', companyId, accountId],
    enabled: Boolean(localStorage.getItem('token')),
    queryFn: async () => {
      const { data } = await axiosClient.get<{ items: AppNotification[] }>('/notifications');
      return data.items;
    },
    refetchInterval: 30_000,
  });

  useEffect(() => {
    if (!client || !socketConnected) return;
    const subscription = client.subscribe('/user/queue/notifications', () => void refetch());
    void refetch();
    return () => subscription.unsubscribe();
  }, [client, refetch, socketConnected]);

  const unreadCount = items.filter((item) => item.readAt === null).length;

  function close(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  }

  function openNotification(item: AppNotification) {
    close(true);
    if (item.readAt === null) {
      void axiosClient.patch(`/notifications/${item.id}/read`).then(() => refetch()).catch(() => {});
    }
    const path = item.link || (companyId ? item.type === 'FOLLOW' ? `/users/${item.actorId}` : '/feed' : '/home');
    navigate(path);
  }

  return (
    <div className="relative" onKeyDown={(event) => { if (event.key === 'Escape' && open) close(true); }}>
      <button ref={trigger} type="button" onClick={() => setOpen((value) => !value)} className="hp-icon-button relative z-50"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open} aria-controls={open ? panelId : undefined}>
        <Bell size={20} aria-hidden="true" />
        {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full border border-white bg-global" />}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => close()} />
          <section id={panelId} aria-label="Notifications" className="fixed inset-x-3 top-[4.5rem] z-50 overflow-hidden rounded-lg border border-[var(--hp-line)] bg-white shadow-[var(--hp-elevation-menu)] sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-2 sm:w-96">
            <header className="flex items-center justify-between border-b border-[var(--hp-line)] px-4 py-3">
              <h2 className="text-lg font-bold">Notifications</h2>
              {unreadCount > 0 && <span className="text-xs font-semibold text-[var(--hp-accent-ink)]">{unreadCount} unread</span>}
            </header>
            {items.length > 0 ? (
              <ul className="max-h-[min(24rem,65vh)] divide-y divide-[var(--hp-line)] overflow-y-auto">
                {items.map((item) => <NotificationRow key={item.id} item={item} onOpen={() => openNotification(item)} />)}
              </ul>
            ) : isError ? (
              <div className="space-y-3 px-4 py-5 text-sm">
                <p role="alert">Notifications are unavailable.</p>
                <button type="button" className="hp-secondary" onClick={() => void refetch()}>Try again</button>
              </div>
            ) : isPending ? (
              <div role="status" aria-label="Loading notifications" className="space-y-3 p-4">
                <span className="hp-skeleton block h-5 w-3/4" />
                <span className="hp-skeleton block h-5 w-1/2" />
              </div>
            ) : <p className="px-4 py-8 text-center text-sm text-[var(--hp-muted)]">No notifications yet</p>}
          </section>
        </>
      )}
    </div>
  );
}
