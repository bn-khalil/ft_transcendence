// @ts-nocheck
export const DEFAULT_LOGO = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIZl1c0aqF0dh7ip0qBsGsmExKUCQyka5T1aeTu-gHog&s';

export const EMPLOYEE_OPTIONS = [
  { value : 'Not Selected' , label : 'Select number of empoyee please :)'},
  { value: '1 - 50', label: '1 - 50' },
  { value: '51 - 200', label: '51 - 200' },
  { value: '201 - 500', label: '201 - 500' },
  { value: '501 - 1000', label: '501 - 1000' },
  { value: '1000+', label: '1000+' },
];
export const INDUSTRY_OPTIONS = [
  { value : 'Not Selected '  , label : 'Select  industry please :)'},
  { value: 'Technology', label: 'Technology' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Education', label: 'Education' },
  { value: 'Social & Non-Profit', label: 'Social & Non-Profit' },
  { value: 'E-commerce', label: 'E-commerce' },
];

export const MONTH_OPTIONS = [
  
  { value: '1', label: 'January' }, { value: '2', label: 'February' },
  { value: '3', label: 'March' }, { value: '4', label: 'April' },
  { value: '5', label: 'May' }, { value: '6', label: 'June' },
  { value: '7', label: 'July' }, { value: '8', label: 'August' },
  { value: '9', label: 'September' }, { value: '10', label: 'October' },
  { value: '11', label: 'November' }, { value: '12', label: 'December' },
];

export const DAY_OPTIONS = [];
for (let i = 1; i <= 31; i++) {
  DAY_OPTIONS.push({ value: String(i), label: String(i) });
}

export const YEAR_OPTIONS = [];
const currentYear = new Date().getFullYear();
for (let y = currentYear; y >= currentYear - 50; y--) {
  YEAR_OPTIONS.push({ value: String(y), label: String(y) });
}

export const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/company/', index: 0 },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/company/', index: 1 },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://web.facebook.com/company/', index: 2 },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'Enter your LinkedIn address', index: 3 },
  { key: 'youtube', label: 'Youtube', placeholder: 'Enter your youtube address', index: 4 },
];

import z from 'zod';

const requiredText = (label) => z.preprocess(
  (value) => value == null ? '' : value,
  z.string().trim().min(1, `${label} is required`)
);

const httpsUrl = (label) => z.preprocess(
  (value) => value == null ? '' : value,
  z.string()
    .trim()
    .min(1, `${label} is required`)
    .url(`${label} must be a valid URL`)
    .refine((value) => {
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && Boolean(url.hostname);
      } catch {
        return false;
      }
    }, `${label} must start with https://`)
);

export const companySchema = z.object({
  name: requiredText('Company Name'),
  url: httpsUrl('Website URL'),
  logoUrl: requiredText('Company Logo'),
  industry: requiredText('Industry'),
  employees: requiredText('Company Size'),
  foundedDate: requiredText('Founded Date'),
  description: requiredText('Description'),
  photoUrls: z.preprocess(
    (value) => value == null ? [] : value,
    z.array(requiredText('Photo')).length(3, '3 workplace photos required')
  ),
  socialLinks: z.preprocess(
    (value) => value == null ? [] : value,
    z.array(httpsUrl('Social link')).length(5, '5 social links required')
  ),
});

export function validateCompanyProfile(company) {
  if (!company || !company.id) {
    return { isComplete: false, errors: {} };
  }

  const result = companySchema.safeParse(company);
  if (result.success) {
    return { isComplete: true, errors: {} };
  }

  const errors = {};
  for (const issue of result.error.issues) {
    const [field, index] = issue.path;
    if (field === 'socialLinks' && typeof index === 'number') {
      if (!errors.socialLinks) errors.socialLinks = [];
      if (!errors.socialLinks[index]) errors.socialLinks[index] = issue.message;
    } else if (!errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { isComplete: false, errors };
}

export function isCompanyProfileComplete(company) {
  return validateCompanyProfile(company).isComplete;
}
