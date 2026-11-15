import { Bell, Briefcase, Menu, Plus, UserCheck, UserPlus2Icon } from 'lucide-react'
import { Link } from 'react-router-dom'
import useCompanyStore from '../../Pages/AuthPages/Companystore'
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // merge with your react-router-dom import
import { useChat } from "../../context/ChatProvider";
import { getUserProfileWithID } from "../../network/lib/user";
import { getCompanyById } from "../../Services/CompanyService";
import { axiosClient } from "../../network/apiClient";
import { timeAgo } from '../../utils/timeUtils';
import type { AppNotification } from '../../Services/Types';


const names: Record<string, string> = {};

function NotificationRow({ notification, onOpen }: { notification: AppNotification; onOpen: (n: AppNotification) => void }) {
  const [name, setName] = useState(names[notification.actorId] ?? "");
  const unread = notification.readAt === null;

  useEffect(() => {
    if (names[notification.actorId])
      return;
    getUserProfileWithID({ id: notification.actorId })
      .then(({ data }: any) => {
        const resolved = [data.firstname, data.lastname].filter(Boolean).join(" ") || data.username || "";
        if (resolved) {
          names[notification.actorId] = resolved;
          setName(resolved);
        } else {
          return getCompanyById(notification.actorId).then(({ data: c }: any) => {
            names[notification.actorId] = c.name || "";
            setName(c.name || "");
          }).catch(() => {});
        }
      })
      .catch(() => {
        getCompanyById(notification.actorId)
          .then(({ data }: any) => {
            names[notification.actorId] = data.name || "";
            setName(data.name || "");
          })
          .catch(() => {});
      });
  }, [notification.actorId]);

  let Icon = Bell;
  let content = (
        <>
          <span className="font-bold text-slate-900">{name}</span> {notification.message}.
        </>
      );

  if (notification.type === "FOLLOW") {
    Icon = UserPlus2Icon;
  } else if (notification.type === "CREATE_OFFER") {
    Icon = Briefcase;
  }


  return (
    <li className="">
      <button
        type="button"
        onClick={() => onOpen(notification)}
        className={`w-full cursor-pointer flex gap-3 px-4 py-4 text-left  transition-colors ${
          unread ? "bg-global/5 border-l-[1.5px] border-l-global/50" : "bg-white border-l-transparent"
        }`}
      >
        <span
          className={`h-9 w-9 rounded-lg flex items-center justify-center ${
            unread ? "bg-global/14 text-global" : " border-slate-200 text-gray-400"
          }`}
        >
          <Icon className="w-5 h-5" />
        </span>

        <span className="flex-1">
          <span className={`block  text-sm ${unread ? "text-gray-700" : "text-gray-400"}`}>
            {content}
          </span>
        </span>

        <span className={`block text-xs mt-1 ${unread ? "text-global font-semibold" : "text-slate-400"}`}>
          {timeAgo(notification.createdAt)}
        </span>
      </button>
    </li>
  );
}

function TopBarCompany({ onToggle }: { onToggle: any }) {
  const company = useCompanyStore((state) => state.company)
  const navigate = useNavigate();
  const { client, socketConnected } = useChat() as any;

  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  const load = () => axiosClient.get<{ items: AppNotification[]; unreadCount: number }>("/notifications")
      .then(({ data }) => {
        setItems(data.items);
        setUnreadCount(data.unreadCount);
      })
      .catch((err: any) => {});

  useEffect(() => {
    load();
  }, [socketConnected]);

  useEffect(() => {
    if (!client || !socketConnected)
      return;

    const subscription = client.subscribe("/user/queue/notifications", () => load());
    return () => subscription.unsubscribe();
  }, [client, socketConnected]);

  const handleOpen = async (n: AppNotification) => {
    if (n.readAt === null) {
      try {
        await axiosClient.patch(`/notifications/${n.id}/read`);
        load();
      } catch (err) {
        console.error("Failed to mark notification as read", err);
      }
    }
    setOpen(false);
    // Company users need company-prefixed routes; convert USER-only paths
    let link = n.link ?? '/company/home';
    if (link.startsWith('/posts/')) link = `/company${link}`;
    else if (link.startsWith('/users/')) link = `/company${link}`;
    navigate(link);
  };

  console.log(items);

  return (
    <header className="h-16 sm:h-20 bg-white border-b border-slate-200 px-4 sm:px-6 md:px-8 flex items-center justify-between">
      <div className="flex items-center space-x-2.5 sm:space-x-4 md:space-x-5">
          <button type="button" onClick={onToggle} className="lg:hidden p-1 text-slate-700 hover:text-slate-900">
            <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-global/5 rounded-md shadow-sm text-center flex items-center justify-center">
          {
            company.logoUrl?
            <img src={company.logoUrl} className='w-full h-full object-cover rounded-md'/>
            :
            <Briefcase className='text-global'/>
          }
          </div>
          <h1 className="text-sm sm:text-base md:text-md font-semibold text-slate-900 leading-tight">
              <span className='text-[8px] sm:text-xs md:text-sm font-extralight block'>Company</span>
              {company.name}
          </h1>
      </div>
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="p-1.5 sm:p-2 cursor-pointer transition-colors relative text-slate-600 hover:text-slate-900"
            aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
            aria-expanded={open}
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            {unreadCount > 0 && (
              <span className="absolute rounded-full top-1 right-1 w-2 h-2 bg-global"></span>
            )}
          </button>

          {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />}

          {open && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] rounded-lg bg-white border border-slate-200 shadow-xl z-50">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-900">Notifications</h2>
                {unreadCount > 0 && (
                  <span className="text-xs text-slate-500">{unreadCount} unread</span>
                )}
              </div>

              {items.length === 0 ? (
                <p className="px-4 py-8 text-sm text-gray-400 font-medium text-center">
                  No notifications yet
                </p>
              ) : (
                <ul className="max-h-96 rounded-b-2xl overflow-y-auto">
                  {items.map((n) => (
                    <NotificationRow key={n.id} notification={n} onOpen={handleOpen} />
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <Link 
          to="/company/offer/create" 
          className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 md:px-4 cursor-pointer flex items-center space-x-1.5 sm:space-x-2 md:space-x-3 bg-global border border-global text-white hover:bg-global-hover hover:text-white font-semibold text-xs sm:text-sm transition-colors rounded-xs"
        >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline text-md">Post a job</span>
            <span className="sm:hidden">Post</span>
        </Link>
      </div>
    </header>
  )
}

export default TopBarCompany