import { Bell, Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

function TopBarUser({ onToggle }: { onToggle: () => void }) {
  const location = useLocation();

  const titles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/@me/chats": "Messages",
    "/@me/applications": "My Applications",
    "/jobs": "Find Jobs",
    "/companies": "Browse Companies",
    "/@me/profile": "Profile",
  };

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onToggle} className="lg:hidden p-1">
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl md:text-2xl font-black text-slate-900">
          {titles[location.pathname] || "Dashboard"}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="hidden md:inline-block px-3 py-2 border border-global text-global hover:bg-global hover:text-white font-semibold text-sm transition-colors"
        >
          Back to homepage
        </Link>
        <button type="button" className="p-2">
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

export default TopBarUser;