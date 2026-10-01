// @ts-nocheck
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9001/api/v1/companies';
export const DEFAULT_LOGO = 'https://placehold.co/80x80/e5e7eb/9ca3af?text=';

export const EMPLOYEE_OPTIONS = [
  { value: '1 - 50', label: '1 - 50' },
  { value: '51 - 200', label: '51 - 200' },
  { value: '201 - 500', label: '201 - 500' },
  { value: '501 - 1000', label: '501 - 1000' },
  { value: '1000+', label: '1000+' },
];

export const INDUSTRY_OPTIONS = [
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

export const DAY_OPTIONS = Array.from({ length: 31 }, function(_, i) {
  return { value: String(i + 1), label: String(i + 1) };
});

export const YEAR_OPTIONS = Array.from({ length: 50 }, function(_, i) {
  let year = new Date().getFullYear() - i;
  return { value: String(year), label: String(year) };
});

export const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/company/', index: 0 },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/company/', index: 1 },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://web.facebook.com/company/', index: 2 },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'Enter your LinkedIn address', index: 3 },
  { key: 'youtube', label: 'Youtube', placeholder: 'Enter your youtube address', index: 4 },
];

export function validateCompanyProfile(company) {
  let missing = [];
  
  if (!company?.name?.trim()) missing.push('Company Name');
  if (!company?.logoUrl?.trim()) missing.push('Company Logo');
  if (!company?.url?.trim()) missing.push('Website URL');
  if (!company?.industry?.trim()) missing.push('Industry');
  if (!company?.employees?.trim()) missing.push('Company Size');
  if (!company?.foundedDate?.trim()) missing.push('Date Founded');
  if (!company?.description?.trim()) missing.push('Description');

  let photos = (company?.photoUrls || []).filter(function(p) {
    return p && typeof p === 'string' && p.trim() !== '';
  });

  if (photos.length !== 3) {
    missing.push(`Office Photos (${photos.length}/3 uploaded)`);
  }

  let socials = (company?.socialLinks || []).filter(function(s) {
    return s && typeof s === 'string' && s.trim() !== '';
  });

  if (socials.length !== 5) {
    missing.push(`Social Links (${socials.length}/5 provided)`);
  }

  return {
    isComplete: missing.length === 0,
    missingFields: missing,
  };
}

export function isCompanyProfileComplete(company) {
  if (!company || !company.id) return false;
  return Boolean(company.isComplete) || validateCompanyProfile(company).isComplete;
}

export function getAuthHeaders() {
  const token = localStorage.getItem('token');
  let userId = '';
  try {
    const dataStorage = localStorage.getItem('data-storage');
    if (dataStorage) {
      const parsed = JSON.parse(dataStorage);
      userId = parsed?.state?.id || '';
    }
  } catch (e) {}

  if (!userId && token) {
    try {
      const base64Url = token.split('.')[1];
      if (base64Url) {
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map(function(c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            })
            .join('')
        );
        const parsed = JSON.parse(jsonPayload);
        userId = parsed?.id || '';
      }
    } catch (e) {}
  }

  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (userId) headers['X-User-Id'] = userId;
  return headers;
}