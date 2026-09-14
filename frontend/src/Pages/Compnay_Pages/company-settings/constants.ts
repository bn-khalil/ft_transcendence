import type { SelectOption, TabName } from './types';

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/v1/companies';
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
  { value: '1', label: 'January' }, { value: '2', label: 'February' },
  { value: '3', label: 'March' }, { value: '4', label: 'April' },
  { value: '5', label: 'May' }, { value: '6', label: 'June' },
  { value: '7', label: 'July' }, { value: '8', label: 'August' },
  { value: '9', label: 'September' }, { value: '10', label: 'October' },
  { value: '11', label: 'November' }, { value: '12', label: 'December' },
];

export const DAY_OPTIONS: SelectOption[] = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1), label: String(i + 1),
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

export interface CompanyValidationResult {
  isComplete: boolean;
  missingFields: string[];
}

export function validateCompanyProfile(company: any): CompanyValidationResult {
  const missing: string[] = [];
  
  // 1. Check all text fields
  if (!company?.name?.trim()) missing.push('Company Name');
  if (!company?.logoUrl?.trim()) missing.push('Company Logo');
  if (!company?.url?.trim()) missing.push('Website URL');
  if (!company?.industry?.trim()) missing.push('Industry');
  if (!company?.employees?.trim()) missing.push('Company Size');
  if (!company?.foundedDate?.trim()) missing.push('Date Founded');
  if (!company?.description?.trim()) missing.push('Description');

  // 2. STRICT: Must have exactly 3 photos
  const photos = (company?.photoUrls || []).filter(
    (p: string) => p && typeof p === 'string' && p.trim() !== ''
  );
  if (photos.length !== 3) {
    missing.push(`Office Photos (${photos.length}/3 uploaded)`);
  }

  // 3. STRICT: Must have exactly 5 social links (Instagram, Twitter, Facebook, LinkedIn, YouTube)
  const socials = (company?.socialLinks || []).filter(
    (s: string) => s && typeof s === 'string' && s.trim() !== ''
  );
  if (socials.length !== 5) {
    missing.push(`Social Links (${socials.length}/5 provided)`);
  }

  return {
    isComplete: missing.length === 0,
    missingFields: missing,
  };
}

export function isCompanyProfileComplete(company: any): boolean {
  if (!company || !company.id) return false;
  return validateCompanyProfile(company).isComplete;
}