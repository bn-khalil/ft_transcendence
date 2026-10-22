import { z } from 'zod';
import type { SyntheticEvent } from 'react';
import defaultWorkplacePhoto from '../../assets/default-workplace.svg';

export { defaultWorkplacePhoto };

export function showDefaultWorkplacePhoto(event: SyntheticEvent<HTMLImageElement>) {
  if (event.currentTarget.getAttribute('src') !== defaultWorkplacePhoto) {
    event.currentTarget.src = defaultWorkplacePhoto;
  }
}

export const DEFAULT_LOGO = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIZl1c0aqF0dh7ip0qBsGsmExKUCQyka5T1aeTu-gHog&s';

export const EMPLOYEE_OPTIONS = [
  { value: '', label: 'Select company size' },
  { value: '1 - 50', label: '1 - 50' },
  { value: '51 - 200', label: '51 - 200' },
  { value: '201 - 500', label: '201 - 500' },
  { value: '501 - 1000', label: '501 - 1000' },
  { value: '1000+', label: '1000+' },
];

export const INDUSTRY_OPTIONS = [
  { value: '', label: 'Select industry' },
  { value: 'Technology', label: 'Technology' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Education', label: 'Education' },
  { value: 'Social & Non-Profit', label: 'Social & Non-Profit' },
  { value: 'E-commerce', label: 'E-commerce' },
];

export const MONTH_OPTIONS = [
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

export const DAY_OPTIONS = Array.from({ length: 31 }, (_, index) => {
  const value = String(index + 1);
  return { value, label: value };
});

const currentYear = new Date().getFullYear();
export const YEAR_OPTIONS = Array.from({ length: 51 }, (_, index) => {
  const value = String(currentYear - index);
  return { value, label: value };
});

export const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/company/', index: 0 },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/company/', index: 1 },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://web.facebook.com/company/', index: 2 },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://www.linkedin.com/company/', index: 3 },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://www.youtube.com/@company/', index: 4 },
];

const requiredText = (label: string) => z.string().trim().min(1, `${label} is required`);

const httpsUrl = (label: string) => requiredText(label)
  .url(`${label} must be a valid URL`)
  .refine((value) => value.startsWith('https://'), `${label} must start with https://`);
  
const foundedDate = requiredText('Founded Date')
  .regex(
    /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
    'Founded Date must include a valid day, month, and year'
  )
  .refine((value) => {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day;
  }, 'Founded Date must be a real calendar date');

export const companySchema = z.object({
  name: z.string().trim()
    .min(3, 'Company name must be at least 3 characters')
    .max(20, 'Company name must be at most 20 characters'),
  url: z.union([httpsUrl('Website URL'), z.literal('')]),
  logoUrl: requiredText('Company logo'),
  industry: z.string().trim(),
  employees: z.string().trim(),
  foundedDate: z.union([foundedDate, z.literal('')]),
  description: z.string().trim().max(500, 'Description must be at most 500 characters'),
  photoUrls: z.array(z.string().trim()).max(3, 'At most three workplace photos are allowed'),
  socialLinks: z.array(z.union([httpsUrl('Social link'), z.literal('')])).max(5, 'At most five social links are allowed'),
});

export type CompanyProfileValues = z.infer<typeof companySchema>;

export type CompanyProfileSource = Partial<CompanyProfileValues> & { id?: string };

export function createCompanyProfileValues(company: CompanyProfileSource = {}): CompanyProfileValues {
  return {
    name: company.name ?? '',
    url: company.url ?? '',
    logoUrl: company.logoUrl ?? '',
    industry: company.industry ?? '',
    employees: company.employees ?? '',
    foundedDate: company.foundedDate ?? '',
    description: company.description ?? '',
    photoUrls: Array.from({ length: 3 }, (_, index) => company.photoUrls?.[index] ?? ''),
    socialLinks: Array.from({ length: 5 }, (_, index) => company.socialLinks?.[index] ?? ''),
  };
}

export function isCompanyProfileComplete(company: CompanyProfileSource | null | undefined) {
  return companySchema.shape.name.safeParse(company?.name).success
    && companySchema.shape.logoUrl.safeParse(company?.logoUrl).success;
}
