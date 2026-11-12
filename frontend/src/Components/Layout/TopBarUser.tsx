import { useEffect, useReducer, useRef, useState } from "react";
import { Bell, Menu, UserCheck, UserCheck2, UserPlus, UserPlus2, UserPlus2Icon } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { titles } from "../../constants/NavItems";
import { useChat } from "../../context/ChatProvider";
import { getUserProfileWithID } from "../../network/lib/user";
import { axiosClient } from "../../network/apiClient";

/* ---------------- types + state ---------------- */

interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  type: string;
  message: string;
  link: string;
  createdAt: string;
  readAt: string | null;
}

interface State {
  items: AppNotification[];
  unreadCount: number;
}

type Action =
  | { type: "loaded"; items: AppNotification[]; unreadCount: number }
  | { type: "received"; notification: AppNotification }
  | { type: "read"; notification: AppNotification };

const byNewest = (a: AppNotification, b: AppNotification) =>
  b.createdAt.localeCompare(a.createdAt);

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loaded": {
      // keep live items that are newer than everything the server returned
      const ids = new Set(action.items.map((i) => i.id));
      const newest = action.items[0]?.createdAt ?? "";
      const extras = state.items.filter(
        (i) => !ids.has(i.id) && i.createdAt > newest
      );
      return {
        items: [...extras, ...action.items].sort(byNewest),
        unreadCount:
          action.unreadCount + extras.filter((i) => i.readAt === null).length,
      };
    }
    case "received": {
      const n = action.notification;
      if (state.items.some((i) => i.id === n.id)) return state; // dedupe
      return {
        items: [n, ...state.items].sort(byNewest),
        unreadCount: state.unreadCount + (n.readAt === null ? 1 : 0),
      };
    }
    case "read": {
      const updated = action.notification;
      const old = state.items.find((i) => i.id === updated.id);
      const wasUnread = old !== undefined && old.readAt === null;
      return {
        items: state.items.map((i) => (i.id === updated.id ? updated : i)),
        unreadCount: Math.max(0, state.unreadCount - (wasUnread ? 1 : 0)),
      };
    }
  }
}

/* ---------------- sender name (cached by actorId) ---------------- */

const nameCache = new Map<string, Promise<string | null>>();

function loadActorName(actorId: string): Promise<string | null> {
  let cached = nameCache.get(actorId);
  if (!cached) {
    cached = getUserProfileWithID({ id: actorId })
      .then(({ data }: any) => {
        // change these to the real fields of your profile object
        const name = `${data.firstName ?? ""} ${data.lastName ?? ""}`.trim();
        return name || null;
      })
      .catch(() => {
        nameCache.delete(actorId);
        return null;
      });
    nameCache.set(actorId, cached);
  }
  return cached;
}
// Company actors need the company-profile lookup instead. Add it later.

function notificationText(n: AppNotification, name: string | null) {
  if (!name) return n.message;
  if (n.type === "FOLLOW_REQUEST") return `${name} sent you a connection request.`;
  if (n.type === "CONNECTION_ACCEPTED")
    return `${name} accepted your connection request.`;
  return n.message;
}

function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

function NotificationRow({
  notification,
  onOpen,
}: {
  notification: AppNotification;
  onOpen: (n: AppNotification) => void;
}) {
  const [name, setName] = useState<string | null>(null);
  const unread = notification.readAt === null;

  useEffect(() => {
    let alive = true;
    loadActorName(notification.actorId).then((n) => alive && setName(n));
    return () => {
      alive = false;
    };
  }, [notification.actorId]);

  const Icon =
    notification.type === "FOLLOW_REQUEST"
      ? UserPlus2Icon
      : notification.type === "CONNECTION_ACCEPTED"
        ? UserCheck
        : Bell;

  let content: React.ReactNode = notification.message;
  if (name && notification.type === "FOLLOW_REQUEST") {
    content = (
      <>
        <span className="font-bold text-slate-900">{name}</span> sent you a
        connection request.
      </>
    );
  } else if (name && notification.type === "CONNECTION_ACCEPTED") {
    content = (
      <>
        <span className="font-bold text-slate-900">{name}</span> accepted your
        connection request.
      </>
    );
  }

  return (
    <li className="">
      <button
        type="button"
        onClick={() => onOpen(notification)}
        className={`w-full cursor-pointer flex  gap-3 px-4 py-3 text-left  transition-colors ${
          unread ? "bg-global/5 border-l-[1.5px] border-l-global/50" : "bg-white border-l-transparent"
        }`}
      >
        <span
          className={`h-9 w-9 rounded-lg shrink-0 flex items-center justify-center ${
            unread
              ? "bg-global/14 text-global"
              : " border-slate-200 text-gray-400"
          }`}
        >
          <Icon className="w-5 h-5" />
        </span>

        <span className="flex-1 min-w-0">
          <span
            className={`block font-medium  text-sm ${
              unread ? "text-gray-700" : "text-gray-400 font-normal"
            }`}
          >
            {content}
          </span>
          <span
            className={`block text-xs mt-1 ${
              unread ? "text-global font-semibold" : "text-slate-400"
            }`}
          >
            {timeAgo(notification.createdAt)}
          </span>
        </span>

      </button>
    </li>
  );
}

/* ---------------- the top bar ---------------- */

function TopBarUser({ onToggle }: { onToggle: any }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { client, socketConnected } = useChat() as any;

  const [state, dispatch] = useReducer(reducer, { items: [], unreadCount: 0 });
  const [open, setOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  // 1. load saved notifications (on mount and on every connect / reconnect)
  useEffect(() => {
    let cancelled = false;
    axiosClient
      .get<{ items: AppNotification[]; unreadCount: number }>("/notifications")
      .then(({ data }) => {
        if (!cancelled)
          dispatch({
            type: "loaded",
            items: data.items,
            unreadCount: data.unreadCount,
          });
      })
      .catch((err) => console.error("Failed to load notifications", err));
    return () => {
      cancelled = true;
    };
  }, [socketConnected]);

  // 2. live notifications
  useEffect(() => {
    if (!client || !socketConnected) return;
    const subscription = client.subscribe(
      "/user/queue/notifications",
      (frame: { body: string }) => {
        try {
          dispatch({ type: "received", notification: JSON.parse(frame.body) });
        } catch (err) {
          console.error("Bad notification frame", err);
        }
      }
    );
    return () => subscription.unsubscribe();
  }, [client, socketConnected]);

  // 3. close dropdown on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!bellRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // 4. open a notification: mark as read, then navigate
  const handleOpen = async (n: AppNotification) => {
    if (n.readAt === null) {
      try {
        const { data } = await axiosClient.patch<AppNotification>(
          `/notifications/${n.id}/read`
        );
        dispatch({ type: "read", notification: data });
      } catch (err) {
        console.error("Failed to mark notification as read", err);
      }
    }
    setOpen(false);
    navigate(n.link);
  };


  const { items, unreadCount } = state;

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

      <div className="flex items-center gap-4">

        <div ref={bellRef} className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="relative"
            aria-label={
              unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"
            }
            aria-expanded={open}
          >
            <Bell className="w-6 h-6 cursor-pointer" />
            {unreadCount > 0 && (
              <span className="absolute rounded-full -top-1 -right-px w-2 h-2 bg-global ">
              </span>
            )}
          </button>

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
    </header>
  );
}

export default TopBarUser;