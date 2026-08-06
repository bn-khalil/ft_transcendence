import type { SelectOption, TabName } from './types';

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/api/v1/companies';

export const DEFAULT_LOGO = 'https://placehold.co/80x80/e5e7eb/9ca3af?text=';

export const TABS: TabName[] = ['Overview', 'Social Links'];

export const EMPLOYEE_OPTIONS: SelectOption[] = [
  { value: '1 - 50', label: '1 - 50' },
  { value: '51 - 200', label: '51 - 200' },
  { value: '201 - 500', label: '201 - 500' },
  { value: '501 - 1000', label: '501 - 1000' },
  { value: '1000+', label: '1000+' },
];

export const INDUSTRY_OPTIONS: SelectOption[] = [
  { value: 'Technology', label: 'Technology' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Education', label: 'Education' },
  { value: 'Social & Non-Profit', label: 'Social & Non-Profit' },
  { value: 'E-commerce', label: 'E-commerce' },
];

export const MONTH_OPTIONS: SelectOption[] = [
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

export const DAY_OPTIONS: SelectOption[] = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
}));

export const YEAR_OPTIONS: SelectOption[] = Array.from({ length: 50 }, (_, i) => {
  const year = new Date().getFullYear() - i;
  return { value: String(year), label: String(year) };
});

export const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/company/', index: 0 },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/company/', index: 1 },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://web.facebook.com/company/', index: 2 },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'Enter your LinkedIn address', index: 3 },
  { key: 'youtube', label: 'Youtube', placeholder: 'Enter your youtube address', index: 4 },
];

export const NAV_ITEMS = [
  { icon: 'Dashboard', label: 'Dashboard' },
  { icon: 'Messages', label: 'Messages', badge: 1 },
  { icon: 'Applications', label: 'My Applications' },
  { icon: 'FindJobs', label: 'Find Jobs' },
  { icon: 'Companies', label: 'Browse Companies' },
] as const;
