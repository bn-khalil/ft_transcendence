import { useState } from 'react';
import { useForm, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { uploadCompanyImage, deleteCompanyImage } from '../../network/lib/company';
import defaultWorkplacePhoto from '../../assets/default-workplace.svg';

// Shared form rules and default values.
export { defaultWorkplacePhoto };

export const DEFAULT_LOGO = defaultWorkplacePhoto;

const EMPLOYEE_OPTIONS = [
  { value: '', label: 'Select company size' },
  { value: '1 - 50', label: '1 - 50' },
  { value: '51 - 200', label: '51 - 200' },
  { value: '201 - 500', label: '201 - 500' },
  { value: '501 - 1000', label: '501 - 1000' },
  { value: '1000+', label: '1000+' },
];

const INDUSTRY_OPTIONS = [
  { value: '', label: 'Select industry' },
  { value: 'Technology', label: 'Technology' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Education', label: 'Education' },
  { value: 'Social & Non-Profit', label: 'Social & Non-Profit' },
  { value: 'E-commerce', label: 'E-commerce' },
];

const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/company/', index: 0 },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/company/', index: 1 },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://web.facebook.com/company/', index: 2 },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://www.linkedin.com/company/', index: 3 },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://www.youtube.com/@company/', index: 4 },
];

function requiredText(label) {
  return z.string().trim().min(1, `${label} is required`);
}

function optionalHttpsUrl(label) {
  return z.string().trim().pipe(
    z.union([
      z.url({ protocol: /^https$/, error: `${label} must be a valid HTTPS URL` }),
      z.literal(''),
    ])
  );
}

function isValidLogoUrl(value) {
  return /^(https?:\/\/|\/(?!\/))/.test(value);
}
function todayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const companySchema = z.object({
  name: z.string().trim()
    .min(3, 'Company name must be at least 3 characters')
    .max(20, 'Company name must be at most 20 characters'),
  logoUrl: requiredText('Company logo').refine(isValidLogoUrl, 'Company logo must be a valid image URL'),
  url: optionalHttpsUrl('Website URL'),
  industry: z.string().trim(),
  employees: z.string().trim(),
  foundedDate: z.union([z.iso.date(), z.literal('')]).refine(
    (date) => date === '' || date <= todayDate(),
    'Date founded cannot be in the future',
  ),
  description: requiredText('Description').max(500, 'Description must be at most 500 characters'),
  photoUrls: z.array(z.string().trim()).max(3, 'At most three workplace photos are allowed'),
  socialLinks: z.array(optionalHttpsUrl('Social link')).max(5, 'At most five social links are allowed'),
});

function createCompanyProfileValues(company = {}) {
  const photoUrls = [];
  const socialLinks = [];

  for (let index = 0; index < 3; index++) {
    photoUrls.push(company.photoUrls?.[index] ?? '');
  }

  for (let index = 0; index < 5; index++) {
    socialLinks.push(company.socialLinks?.[index] ?? '');
  }

  return {
    name: company.name ?? '',
    url: company.url ?? '',
    logoUrl: company.logoUrl ?? '',
    industry: company.industry ?? '',
    employees: company.employees ?? '',
    foundedDate: company.foundedDate ?? '',
    description: company.description ?? '',
    photoUrls: photoUrls,
    socialLinks: socialLinks,
  };
}

// Shared inputs.
function SectionHeader({ title, subtitle }) {
  return (
    <div className="shrink-0 lg:w-64">
      <h3 className="text-base font-bold text-gray-800 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{subtitle}</p>
    </div>
  );
}

function TextField({ label, field, placeholder, type = 'text', max, error }) {
  return (
    <div className="mb-6">
      <label htmlFor={field.name} className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>
      <input
        id={field.name}
        type={type}
        max={max}
        {...field}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className="w-full border border-gray-300 px-4 py-3 text-sm text-gray-700 focus:outline-orange-400 placeholder-gray-400"
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function SelectField({ label, field, options, error }) {
  function renderOption(option) {
    return <option key={option.value} value={option.value}>{option.label}</option>;
  }

  return (
    <div className="mb-6">
      <label htmlFor={field.name} className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>
      <select id={field.name} {...field} aria-invalid={Boolean(error)} className="w-full border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 focus:outline-orange-400">
        {options.map(renderOption)}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// Initialize the form with saved company data.
export function useCompanyForm(company) {
  const [uploading, setUploading] = useState(false);
  const form = useForm({
    defaultValues: createCompanyProfileValues(company),
    mode: 'onBlur',
    resolver: zodResolver(companySchema),
  });
  return { ...form, uploading, setUploading };
}

// Form sections reused by settings and onboarding.
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

export function CompanyDetailsForm({ companyId, uploading, setUploading }) {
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

  function setUploadError(field, message = '') {
    function updateUploadErrors(current) {
      return { ...current, [field]: message };
    }

    setUploadErrors(updateUploadErrors);
  }

  async function uploadImage(file, errorField, onUpload) {
    setUploadError(errorField);

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setUploadError(errorField, 'Only JPEG and PNG images are allowed.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError(errorField, 'Images must be 5 MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const url = await uploadCompanyImage(companyId, file);
      onUpload(url);
    } catch {
      setUploadError(errorField, 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  function changePhoto(index, url) {
    const photos = [...getValues('photoUrls')];
    photos[index] = url;
    setValue('photoUrls', photos, {
      shouldDirty: true,
      shouldValidate: Boolean(errors.photoUrls),
    });
  }

  function saveLogoUrl(url) {
    setValue('logoUrl', url, {
      shouldDirty: true,
      shouldValidate: Boolean(errors.logoUrl),
    });
  }

  function handleLogoChange(event) {
    const file = event.target.files?.[0];

    if (file) {
      const preview = URL.createObjectURL(file);
      saveLogoUrl(preview);
      void uploadImage(file, 'logo', saveLogoUrl);
    }
  }

  function renderPhoto(index) {
    const uploadErrorKey = `photo-${index}`;
    let photoDescription = `Company photo ${index + 1}`;

    if (!photoUrls[index]) {
      photoDescription = 'Default workplace illustration';
    }

    function savePhotoUrl(url) {
      changePhoto(index, url);
    }

    function handlePhotoChange(event) {
      const file = event.target.files?.[0];

      if (file) {
        const preview = URL.createObjectURL(file);
        savePhotoUrl(preview);
        void uploadImage(file, uploadErrorKey, savePhotoUrl);
      }
    }

    async function removePhoto(e) {
      e.preventDefault();
      e.stopPropagation();
      const currentUrl = photoUrls[index];
      if (!currentUrl) return;

      const filename = currentUrl.split('/').pop();
      try {
        if (companyId && filename) {
          await deleteCompanyImage(companyId, filename);
        }
      } catch (err) {
        console.error('Failed to delete image from storage:', err);
      }
      changePhoto(index, '');
    }

    return (
      <div key={index}>
        <label className="relative flex h-40 cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed border-[#FF8C42]">
          <img
            src={photoUrls[index] || defaultWorkplacePhoto}
            alt={photoDescription}
            className="absolute inset-0 h-full w-full object-cover"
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
            onChange={handlePhotoChange}
          />
        </label>
        {photoUrls[index] && (
          <button
            type="button"
            disabled={uploading || isSubmitting}
            onClick={removePhoto}
            className="mt-2 text-sm text-red-600 hover:text-red-800 font-medium cursor-pointer"
          >
            Remove photo
          </button>
        )}
        {(errors.photoUrls?.[index]?.message || uploadErrors[uploadErrorKey]) && (
          <p className="mt-1 text-xs text-red-500">{errors.photoUrls?.[index]?.message || uploadErrors[uploadErrorKey]}</p>
        )}
      </div>
    );
  }

  return (
    <fieldset disabled={isSubmitting} className="space-y-8">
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
                className="sr-only"
                disabled={uploading || isSubmitting}
                onChange={handleLogoChange}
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
          <TextField label="Date Founded" type="date" max={todayDate()} field={register('foundedDate')} error={errors.foundedDate?.message} />
        </div>
      </section>

      <section className="flex flex-col gap-4 border-b border-gray-200 pb-8 lg:flex-row lg:gap-8">
        <SectionHeader title="About Company" subtitle="Briefly describe your company." />
        <div className="flex-1">
          <label className="mb-2 block text-sm font-semibold text-gray-700" htmlFor="company-description">Description (required)</label>
          <textarea
            id="company-description"
            aria-required="true"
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
          {[0, 1, 2].map(renderPhoto)}
        </div>
      </section>
    </fieldset>
  );
}


export function SocialLinksForm() {
  const { register, formState: { errors, isSubmitting } } = useFormContext();

  function renderSocialPlatform(platform) {
    return (
      <TextField
        key={platform.key}
        label={platform.label}
        field={register(`socialLinks.${platform.index}`)}
        placeholder={platform.placeholder}
        error={errors.socialLinks?.[platform.index]?.message}
      />
    );
  }

  return (
    <fieldset disabled={isSubmitting} className="flex flex-col gap-4 lg:flex-row lg:gap-8">
      <SectionHeader title="Social Links" subtitle="Add the full HTTPS address for each of your company social profiles." />
      <div className="flex-1 space-y-6">
        {SOCIAL_PLATFORMS.map(renderSocialPlatform)}
      </div>
    </fieldset>
  );
}
