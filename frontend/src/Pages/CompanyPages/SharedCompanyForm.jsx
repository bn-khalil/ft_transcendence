import { useRef, useState } from 'react';
import { useForm, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { uploadCompanyImage } from '../../network/lib/company';
import defaultWorkplacePhoto from '../../assets/default-workplace.svg';

// Shared form rules and default values.
export { defaultWorkplacePhoto };

export function showDefaultWorkplacePhoto(event) {
  if (event.currentTarget.getAttribute('src') !== defaultWorkplacePhoto) {
    event.currentTarget.src = defaultWorkplacePhoto;
  }
}

export const DEFAULT_LOGO = defaultWorkplacePhoto;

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

export const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/company/', index: 0 },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/company/', index: 1 },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://web.facebook.com/company/', index: 2 },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://www.linkedin.com/company/', index: 3 },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://www.youtube.com/@company/', index: 4 },
];

const requiredText = (label) => z.string().trim().min(1, `${label} is required`);

const optionalHttpsUrl = (label) => z.string().trim().pipe(
  z.union([
    z.url({ protocol: /^https$/, error: `${label} must be a valid HTTPS URL` }),
    z.literal(''),
  ])
);

const foundedDate = requiredText('Founded Date')
  .regex(
    /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
    'Founded Date must include a valid day, month, and year'
  )
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'Founded Date must be a real calendar date');

export const companySchema = z.object({
  name: z.string().trim()
    .min(3, 'Company name must be at least 3 characters')
    .max(20, 'Company name must be at most 20 characters'),
  logoUrl: requiredText('Company logo').refine(
    (value) => /^(https?:\/\/|\/(?!\/))/.test(value),
    'Company logo must be a valid image URL'
  ),
  url: optionalHttpsUrl('Website URL'),
  industry: z.string().trim(),
  employees: z.string().trim(),
  foundedDate: z.union([foundedDate, z.literal('')]),
  description: z.string().trim().max(500, 'Description must be at most 500 characters'),
  photoUrls: z.array(z.string().trim()).max(3, 'At most three workplace photos are allowed'),
  socialLinks: z.array(optionalHttpsUrl('Social link')).max(5, 'At most five social links are allowed'),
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

export const TextField = ({ label, field, placeholder, type = 'text', error }) => (
  <div className="mb-6">
    <label htmlFor={field.name} className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>
    <input
      id={field.name}
      type={type}
      {...field}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      className="w-full border border-gray-300 px-4 py-3 text-sm text-gray-700 focus:outline-orange-400 placeholder-gray-400"
    />
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
);

export const SelectField = ({ label, field, options, error }) => (
  <div className="mb-6">
    <label htmlFor={field.name} className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>
    <select id={field.name} {...field} aria-invalid={Boolean(error)} className="w-full border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 focus:outline-orange-400">
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
);

// Initialize the form with saved company data.
export function useCompanyForm(company) {
  const [uploading, setUploading] = useState(false);
  const uploadLock = useRef(false);
  const form = useForm({
    defaultValues: createCompanyProfileValues(company),
    mode: 'onBlur',
    resolver: zodResolver(companySchema),
  });
  return { ...form, uploading, setUploading, uploadLock };
}

// Form sections reused by settings and onboarding.
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

export function CompanyDetailsForm({ companyId, uploading, setUploading, uploadLock }) {
  const {
    control,
    getValues,
    formState: { errors, isSubmitting },
    register,
    setValue,
  } = useFormContext();
  const [uploadErrors, setUploadErrors] = useState({});

  const logoUrl = useWatch({ control, name: 'logoUrl' });
  const photoUrls = useWatch({ control, name: 'photoUrls' }) ?? [];
  const setUploadError = (field, message = '') => {
    setUploadErrors((current) => ({ ...current, [field]: message }));
  };

  const uploadImage = async (file, errorField, onUpload) => {
    if (uploadLock.current || isSubmitting) return;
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

    uploadLock.current = true;
    setUploading(true);
    try {
      const url = await uploadCompanyImage(companyId, file);
      onUpload(url);
    } catch (error) {
      setUploadError(errorField, error.response?.data?.message || 'Image upload failed. Please try again.');
    } finally {
      uploadLock.current = false;
      setUploading(false);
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
    <fieldset disabled={isSubmitting} className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-gray-200 pb-8 lg:flex-row lg:gap-8">
        <SectionHeader title="Company Logo" subtitle="This image will be shown publicly as your company logo." />
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <img src={logoUrl || DEFAULT_LOGO} onError={showDefaultWorkplacePhoto} alt="Company logo" className="h-20 w-20 shrink-0 border object-cover" />
            <label className="flex min-w-0 flex-1 cursor-pointer flex-col items-center border-2 border-dashed border-[#FF8C42] p-6">
              <span className="mt-2 text-sm text-[#FF8C42]">Click to replace logo</span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="sr-only"
                disabled={uploading || isSubmitting}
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
          <TextField label="Company Name" field={register('name')} error={errors.name?.message} />
          <TextField label="Website" field={register('url')} placeholder="https://www.company.com" error={errors.url?.message} />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label="Company Size" field={register('employees')} options={EMPLOYEE_OPTIONS} error={errors.employees?.message} />
            <SelectField label="Industry" field={register('industry')} options={INDUSTRY_OPTIONS} error={errors.industry?.message} />
          </div>
          <TextField label="Date Founded" type="date" field={register('foundedDate')} error={errors.foundedDate?.message} />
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
                    className="sr-only"
                disabled={uploading || isSubmitting}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadImage(file, uploadErrorKey, (url) => changePhoto(index, url));
                      event.target.value = '';
                    }}
                  />
                </label>
                {photoUrls[index] && (
                  <button type="button" disabled={uploading || isSubmitting} onClick={() => changePhoto(index, '')} className="mt-2 text-sm text-red-600">
                    Remove photo
                  </button>
                )}
                {(errors.photoUrls?.[index]?.message || uploadErrors[uploadErrorKey]) && (
                  <p className="mt-1 text-xs text-red-500">{errors.photoUrls?.[index]?.message || uploadErrors[uploadErrorKey]}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </fieldset>
  );
}


export function SocialLinksForm() {
  const { register, formState: { errors, isSubmitting } } = useFormContext();

  return (
    <fieldset disabled={isSubmitting} className="flex flex-col gap-4 lg:flex-row lg:gap-8">
      <SectionHeader title="Social Links" subtitle="Add the full HTTPS address for each of your company social profiles." />
      <div className="flex-1 space-y-6">
        {SOCIAL_PLATFORMS.map((platform) => (
          <TextField
            key={platform.key}
            label={platform.label}
            field={register(`socialLinks.${platform.index}`)}
            placeholder={platform.placeholder}
            error={errors.socialLinks?.[platform.index]?.message}
          />
        ))}
      </div>
    </fieldset>
  );
}
