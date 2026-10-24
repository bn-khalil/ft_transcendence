import { useEffect, useState } from 'react';
import { Controller, FormProvider, useForm, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../AuthPages/store';
import { updateCompanyProfile, uploadCompanyImage } from '../../network/lib/company';
import { companyRequiredFields, useCompany } from './CompanyProvider';
export { isCompanyProfileComplete } from './CompanyProvider';
import defaultWorkplacePhoto from '../../assets/default-workplace.svg';

function CompanySettings() {
  const navigate = useNavigate();
  const { company, setCompany } = useCompany();
  const [activeTab, setActiveTab] = useState('Overview');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const form = useCompanyForm(company);

  const saveProfile = async (values) => {
    if (!company?.id) {
      setSaveError('Could not find your company profile. Please refresh and try again.');
      return;
    }

    setSaving(true);
    setSaveError('');

    try {
      await updateCompanyProfile({ ...values, id: company.id });
      setCompany({ ...company, ...values });
      navigate('/company/profile');
    } catch {
      setSaveError('Could not save your company profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const showInvalidSection = (errors) => {
    if (errors.socialLinks) {
      setActiveTab('Social Links');
    } else {
      setActiveTab('Overview');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    useUserStore.persist.clearStorage();
    window.location.replace('/');
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(saveProfile, showInvalidSection)} className="max-w-5xl px-7 py-9">
        <div className="mb-2 flex gap-4 border-b border-gray-200 pb-3 sm:gap-8">
          {['Overview', 'Social Links'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? 'border-b-2 border-[#FF8C42] font-bold text-[#1a1a2e]' : 'text-gray-500'}
            >
              {tab}
            </button>
          ))}
        </div>

        {saveError && <p role="alert" className="mb-4 text-sm text-red-600">{saveError}</p>}

        {activeTab === 'Overview' ? (
          <CompanyDetailsForm companyId={company?.id} />
        ) : (
          <SocialLinksForm />
        )}

        <div className="mt-8 flex flex-col gap-6 border-t border-gray-200 pt-6 sm:flex-row sm:justify-between">
          <button type="submit" disabled={saving} className="bg-[#FF8C42] px-8 py-3 text-white disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={handleLogout} className="bg-red-600 px-8 py-3 text-white">
            Logout
          </button>
        </div>
      </form>
    </FormProvider>
  );
}


// Shared form rules and default values.
export { defaultWorkplacePhoto };

export function showDefaultWorkplacePhoto(event) {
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

const requiredText = (label) => z.string().trim().min(1, `${label} is required`);

const httpsUrl = (label) => requiredText(label)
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
  ...companyRequiredFields.shape,
  url: z.union([httpsUrl('Website URL'), z.literal('')]),
  industry: z.string().trim(),
  employees: z.string().trim(),
  foundedDate: z.union([foundedDate, z.literal('')]),
  description: z.string().trim().max(500, 'Description must be at most 500 characters'),
  photoUrls: z.array(z.string().trim()).max(3, 'At most three workplace photos are allowed'),
  socialLinks: z.array(z.union([httpsUrl('Social link'), z.literal('')])).max(5, 'At most five social links are allowed'),
});

export function createCompanyProfileValues(company = {}) {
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

// Shared inputs.
export const SectionHeader = ({ title, subtitle }) => (
  <div className="shrink-0 lg:w-64">
    <h3 className="text-base font-bold text-gray-800 mb-1">{title}</h3>
    <p className="text-sm text-gray-500 leading-relaxed">{subtitle}</p>
  </div>
);

export const TextField = ({ label, value = '', onChange, placeholder, error }) => (
  <div className="mb-6">
    {label && <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>}
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full border border-gray-300 px-4 py-3 text-sm text-gray-700 focus:outline-orange-400 placeholder-gray-400"
    />
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export const SelectField = ({ label, value = '', onChange, options = [], error }) => (
  <div className="mb-6 w-full">
    {label && <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 px-4 py-3 text-sm text-gray-700 bg-white focus:outline-orange-400"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

// Initialize the form with saved company data.
export function useCompanyForm(company) {
  const form = useForm({
    defaultValues: createCompanyProfileValues(company ?? {}),
    mode: 'onBlur',
    resolver: zodResolver(companySchema),
  });
  const { reset } = form;

  useEffect(() => {
    if (company?.id) {
      reset(createCompanyProfileValues(company));
    }
  }, [company, reset]);

  return form;
}

// Form sections reused by settings and onboarding.
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

export function CompanyDetailsForm({ companyId }) {
  const {
    clearErrors,
    control,
    getValues,
    formState: { errors },
    register,
    setValue,
  } = useFormContext();
  const [uploadErrors, setUploadErrors] = useState({});

  const logoUrl = useWatch({ control, name: 'logoUrl' });
  const photoUrls = useWatch({ control, name: 'photoUrls' }) ?? [];
  const foundedDate = useWatch({ control, name: 'foundedDate' });
  const [year = '', month = '', day = ''] = (foundedDate || '--').split('-');

  const setUploadError = (field, message = '') => {
    setUploadErrors((current) => ({ ...current, [field]: message }));
  };

  const updateFoundedDate = (part, value) => {
    const next = { year, month: month === '00' ? '' : month, day: day === '00' ? '' : day, [part]: value };
    const isEmpty = !next.year && !next.month && !next.day;

    if (isEmpty) {
      setValue('foundedDate', '', {
        shouldDirty: true,
        shouldValidate: true,
      });
      clearErrors('foundedDate');
      return;
    }

    const monthValue = next.month ? next.month.padStart(2, '0') : '';
    const dayValue = next.day ? next.day.padStart(2, '0') : '';
    const date = `${next.year}-${monthValue}-${dayValue}`;

    setValue('foundedDate', date, {
      shouldDirty: true,
      shouldValidate: Boolean(errors.foundedDate),
    });
  };

  const uploadImage = async (file, errorField, onUpload) => {
    setUploadError(errorField);

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setUploadError(errorField, 'Only JPEG and PNG images are allowed.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError(errorField, 'Images must be 5 MB or smaller.');
      return;
    }

    if (!companyId) {
      setUploadError(errorField, 'Your company profile is still loading. Please try again.');
      return;
    }

    try {
      const url = await uploadCompanyImage(companyId, file);
      onUpload(url);
    } catch {
      setUploadError(errorField, 'Image upload failed. Please try again.');
    }
  };

  const changePhoto = (index, url) => {
    const photos = [...getValues('photoUrls')];
    photos[index] = url;
    setValue('photoUrls', photos, {
      shouldDirty: true,
      shouldValidate: Boolean(errors.photoUrls),
    });
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-gray-200 pb-8 lg:flex-row lg:gap-8">
        <SectionHeader title="Company Logo" subtitle="This image will be shown publicly as your company logo." />
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <img src={logoUrl || DEFAULT_LOGO} alt="Company logo" className="h-20 w-20 shrink-0 border object-cover" />
            <label className="flex min-w-0 flex-1 cursor-pointer flex-col items-center border-2 border-dashed border-[#FF8C42] p-6">
              <span className="mt-2 text-sm text-[#FF8C42]">Click to replace logo</span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void uploadImage(file, 'logo', (url) => {
                      setValue('logoUrl', url, { shouldDirty: true, shouldValidate: Boolean(errors.logoUrl) });
                    });
                  }
                  event.target.value = '';
                }}
              />
            </label>
          </div>
          {(errors.logoUrl?.message || uploadErrors.logo) && (
            <p className="mt-1 text-xs text-red-500">{errors.logoUrl?.message || uploadErrors.logo}</p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4 border-b border-gray-200 pb-8 lg:flex-row lg:gap-8">
        <SectionHeader title="Company Details" subtitle="Introduce your company's core information." />
        <div className="flex-1">
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <TextField label="Company Name" value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
            )}
          />
          <Controller
            name="url"
            control={control}
            render={({ field, fieldState }) => (
              <TextField label="Website" value={field.value} onChange={field.onChange} placeholder="https://www.company.com" error={fieldState.error?.message} />
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="employees"
              control={control}
              render={({ field, fieldState }) => (
                <SelectField label="Company Size" value={field.value} onChange={field.onChange} options={EMPLOYEE_OPTIONS} error={fieldState.error?.message} />
              )}
            />
            <Controller
              name="industry"
              control={control}
              render={({ field, fieldState }) => (
                <SelectField label="Industry" value={field.value} onChange={field.onChange} options={INDUSTRY_OPTIONS} error={fieldState.error?.message} />
              )}
            />
          </div>
          <p className="mb-2 block text-sm font-semibold text-gray-700">Date Founded</p>
          <div className="grid grid-cols-3 gap-2">
            <SelectField value={day ? String(Number(day)) : ''} onChange={(value) => updateFoundedDate('day', value)} options={[{ value: '', label: 'Day' }, ...DAY_OPTIONS]} />
            <SelectField value={month ? String(Number(month)) : ''} onChange={(value) => updateFoundedDate('month', value)} options={[{ value: '', label: 'Month' }, ...MONTH_OPTIONS]} />
            <SelectField value={year} onChange={(value) => updateFoundedDate('year', value)} options={[{ value: '', label: 'Year' }, ...YEAR_OPTIONS]} />
          </div>
          {errors.foundedDate?.message && <p className="mt-1 text-xs text-red-500">{errors.foundedDate?.message}</p>}
        </div>
      </section>

      <section className="flex flex-col gap-4 border-b border-gray-200 pb-8 lg:flex-row lg:gap-8">
        <SectionHeader title="About Company" subtitle="Briefly describe your company." />
        <div className="flex-1">
          <label className="mb-2 block text-sm font-semibold text-gray-700" htmlFor="company-description">Description</label>
          <textarea
            id="company-description"
            {...register('description')}
            rows={5}
            maxLength={500}
            placeholder="Tell us about your company..."
            className="w-full border border-gray-300 p-4 text-sm"
          />
          {errors.description?.message && <p className="mt-1 text-xs text-red-500">{errors.description?.message}</p>}
        </div>
      </section>

      <section>
        <SectionHeader title="Company Photos" subtitle="Update the three photos shown on your company profile." />
        {errors.photoUrls?.message && <p className="mb-2 text-xs text-red-500">{errors.photoUrls.message}</p>}
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((index) => {
            const uploadErrorKey = `photo-${index}`;
            return (
              <div key={index}>
                <label className="relative flex h-40 cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed border-[#FF8C42]">
                  <img
                    src={photoUrls[index] || defaultWorkplacePhoto}
                    alt={photoUrls[index] ? `Company photo ${index + 1}` : 'Default workplace illustration'}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={showDefaultWorkplacePhoto}
                  />
                  {!photoUrls[index] && (
                    <span className="relative flex items-center rounded bg-white/90 px-3 py-2 text-[#FF8C42]">
                      <span className="text-xs">Upload Photo</span>
                    </span>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadImage(file, uploadErrorKey, (url) => changePhoto(index, url));
                      event.target.value = '';
                    }}
                  />
                </label>
                {(errors.photoUrls?.[index]?.message || uploadErrors[uploadErrorKey]) && (
                  <p className="mt-1 text-xs text-red-500">{errors.photoUrls?.[index]?.message || uploadErrors[uploadErrorKey]}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}


export function SocialLinksForm() {
  const {
    control,
    getValues,
    formState: { errors },
    setValue,
  } = useFormContext();
  const socialLinks = useWatch({ control, name: 'socialLinks' }) ?? [];

  const updateLink = (index, value) => {
    const links = [...getValues('socialLinks')];
    links[index] = value;
    setValue('socialLinks', links, {
      shouldDirty: true,
      shouldValidate: Boolean(errors.socialLinks?.[index]),
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-8">
        <SectionHeader
          title="Social Links"
          subtitle="Add the full HTTPS address for each of your company social profiles."
        />
        <div className="w-full flex-1 space-y-6">
          {SOCIAL_PLATFORMS.map((platform) => (
            <TextField
              key={platform.key}
              label={platform.label}
              value={socialLinks[platform.index] ?? ''}
              onChange={(value) => updateLink(platform.index, value)}
              placeholder={platform.placeholder}
              error={errors.socialLinks?.[platform.index]?.message}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default CompanySettings;
