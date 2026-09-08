import type { FC } from 'react';

export type ToastType = 'success' | 'error';

export interface ToastState {
  show: boolean;
  message: string;
  type: ToastType;
}

export interface CompanyData {
  id?: string;
  name: string;
  description: string;
  logoUrl: string;
  url: string;
  bio: string;
  companyOffers: string;
  companyTeam: string;
  companyContact?: string;
  socialLinks: string[];
  photoUrls: string[];
  industry: string;
  employees: string;
  foundedDate: string;
  locations: string[];
  techStack: string[];
}

export interface User {
  fullName: string;
  email: string;
  avatar: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SidebarItemProps {
  icon: FC;
  label: string;
  active?: boolean;
  badge?: number;
  onClick?: () => void;
}

export interface SidebarProps {
  user?: User;
  isOpen: boolean;
  onClose: () => void;
}

export interface TopBarProps {
  company: CompanyData | null;
  loading: boolean;
  onOpenSidebar: () => void;
}

export interface SectionHeaderProps {
  title: string;
  subtitle: string;
}

export interface SelectFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}

export interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}

export interface OverviewTabProps {
  data: CompanyData;
  onChange: <K extends keyof CompanyData>(field: K, value: CompanyData[K]) => void;
  onSave: () => void;
  saving: boolean;
  showToast: (message: string, type?: ToastType) => void;
}

export interface SocialLinksTabProps {
  data: CompanyData;
  onChange: <K extends keyof CompanyData>(field: K, value: CompanyData[K]) => void;
  onSave: () => void;
  saving: boolean;
}

export interface CompanySettingsProps {
  companyId?: string;
  currentUser?: User;
}

export type TabName = 'Overview' | 'Social Links';