import { Building2, FileText, Home, MessageSquare, Search, User } from 'lucide-react'

export const navItems = [
    {
        name: "find-jobs",
        path: "/find-jobs"
    },
    {
        name: "brows-companies",
        path: "/companies"
    }
]

export const sidebarItems = [
  {
    name: "Dashboard",
    icon: <Home className="w-5 h-5 font-bold" />,
    url: "/dashboard",
  },
  {
    name: "Messages",
    icon: <MessageSquare className="w-5 h-5 font-bold" />,
    url: "/@me/chats",
    badge: 1,
  },
  {
    name: "My Applications",
    icon: <FileText className="w-5 h-5" />,
    url: "/@me/applications",
  },
  {
    name: "Find Jobs",
    icon: <Search className="w-5 h-5" />,
    url: "/jobs",
  },
  {
    name: "Browse Companies",
    icon: <Building2 className="w-5 h-5" />,
    url: "/companies",
  },
  {
    name: "Profile",
    icon: <User className="w-5 h-5 font-bold" />,
    url: "/@me/profile",
  },
];

export const applicationProcess = [
  "All", "In Review", "Shortlistes", "Interviewing", "Hireing", "Rejecting"
]