import { useEffect, useState } from "react";
import { Bell, Briefcase, Menu, UserCheck, UserGroup, UserPlus2Icon} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { titles } from "../../constants/NavItems";
import { useChat } from "../../context/ChatProvider";
import { getUserProfileWithID } from "../../network/lib/user";
import { axiosClient } from "../../network/apiClient";
import { timeAgo } from "../../utils/timeUtils";
import type { AppNotification } from "../../Services/Types";
import { getCompanyById } from "../../Services/CompanyService";



const names: Record<string, string> = {};

const icons: Record<string, any> = {
  FOLLOW_REQUEST: UserPlus2Icon,
  CONNECTION_ACCEPTED: UserCheck,
  CREATE_OFFER: Briefcase,
};

function NotificationRow({ notification, onOpen }: { notification: AppNotification; onOpen: (n: AppNotification) => void }) {
  const [name, setName] = useState(names[notification.actorId] ?? "");
  const unread = notification.readAt === null;

  useEffect(() => {
	if (notification.type === "CREATE_OFFER"){
		getCompanyById(notification.actorId)
        .then(({ data }: any) => {
          names[notification.actorId] = data.name;
          setName(names[notification.actorId]);
        })
        .catch(() => {});
	} else {
		if (names[notification.actorId])
		  return;

		getUserProfileWithID({ id: notification.actorId })
		  .then(({ data }: any) => {
			const resolved = [data.firstname, data.lastname].filter(Boolean).join(" ") || data.username || "";
			if (resolved) {
			  names[notification.actorId] = resolved;
			  setName(resolved);
			} else {
			  getCompanyById(notification.actorId)
				.then(({ data: c }: any) => {
				  names[notification.actorId] = c.name || "";
				  setName(c.name || "");
				})
				.catch(() => {});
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
	}

  }, [notification.actorId]);

  const Icon = icons[notification.type] ?? Bell;

  const content = name ? (
    <>
      <span className="font-bold text-slate-900 block">{name}</span>
      {notification.message}
    </>
  ) : (
    notification.message
  );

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
          <span
            className={`block  text-sm ${
              unread ? "text-gray-700" : "text-gray-400"
            }`}
          >
            {content}
          </span>
        </span>

          <span
            className={`block text-xs mt-1 ${
              unread ? "text-global font-semibold" : "text-slate-400"
            }`}
          >
            {timeAgo(notification.createdAt)}
          </span>
      </button>
    </li>
  );
}

function TopBarUser({ onToggle }: { onToggle: any }) {
  const location = useLocation();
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
      .catch((err) => console.error("Failed to load notifications", err));

  useEffect(() => {
    load();
  }, [socketConnected]);

  useEffect(() => {
    if (!client || !socketConnected)
		return;
    const subscription = client.subscribe("/user/queue/notifications", () => load());
    return () => subscription.unsubscribe();
  }, [client, socketConnected]);

  useEffect(() => {
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, []);

  const handleOpen = async (n: AppNotification) => {
    if (n.readAt === null) {
      try {
        await axiosClient.patch(`/notifications/${n.id}/read`);
        load();
      } catch (err) {}
    }
    setOpen(false);
    navigate(n.link);
  };

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onToggle} className="lg:hidden p-1">
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl md:text-2xl font-black text-slate-900">
          {titles[location.pathname]}
        </h1>
      </div>

		<div className="flex gap-10">

	  		<UserGroup className="cursor-pointer w-6 h-6 hover:text-black" onClick={()=>navigate("/@me/mynetwork/followers")}/>
						<div className="flex items-center gap-4">
				<div className="relative">
				<button
					type="button"
					onClick={() => setOpen((o) => !o)}
					className="relative"
					aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
					aria-expanded={open}
				>
					<Bell className="w-6 h-6 cursor-pointer hover:text-black" />
					{unreadCount > 0 && (
					<span className="absolute rounded-full -top-1 -right-px w-2 h-2 bg-global "></span>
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
			</div>
		</div>
    </header>
  );
}

export default TopBarUser;