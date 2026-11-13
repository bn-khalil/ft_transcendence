import { Building2, FileText, Home, LayoutDashboard, List, MessageSquare, Newspaper, Search, User, Users, Users2 } from 'lucide-react'

export const navItems = [
    {
        name: "find-jobs",
        path: "/find-jobs"
    },
    {
        name: "brows-companies",
        path: "/brows-companies"
    }
]

export const sidebarItems = [
  {
    name: "Home",
    icon: <Home className="w-5 h-5 font-bold" />,
    url: "/home",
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

export const sidebarItemsCompany = [
  {
    name: "Dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    url: "/company/dashboard",
  },
  {
    name: "Feed",
    icon: <Newspaper className="w-5 h-5" />,
    url: "/company/home",
  },
  {
    name: "Messages",
    icon: <MessageSquare className="w-5 h-5 font-bold" />,
    url: "/company/chats",
    badge: 1,
  },
  {
    name: "All Applications",
    icon: <Users2 className="w-5 h-5 font-bold" />,
    url: "/applications",
  },
  {
    name: "Company Profile",
    icon: <Building2 className="w-5 h-5" />,
    url: "/company/profile",
  },
  {
    name: "Job Listing",
    icon: <List className="w-5 h-5" />,
    url: "/company/offers",
  },
];


export const applicationProcess = [
  "All", "In Review", "Shortlistes", "Interviewing", "Hireing", "Rejecting"
]

export const jobTypesLabel = [
  { label: 'Full-Time', value: 'FULL_TIME', checked: false },
  { label: 'Part-Time', value: 'PART_TIME', checked: false },
  { label: 'Remote', value: 'REMOTE', checked: false },
  { label: 'Internship', value: 'INTERNSHIP', checked: false },
];

export const titles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/home": "Home",
  "/@me/chats": "Messages",
  "/@me/applications": "My Applications",
  "/jobs": "Find Jobs",
  "/companies": "Browse Companies",
  "/@me/profile": "Profile",
  
};