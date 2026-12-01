import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { useState } from 'react';
import { useForm, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { deleteCompanyImage, uploadCompanyImage } from '../../network/lib/company';
import defaultWorkplacePhoto from '../../assets/default-workplace.svg';
import useCompanyStore from '../AuthPages/Companystore';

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
  logoUrl: requiredText('Company logo').regex(/^(https?:\/\/|\/(?!\/))/, 'Company logo must be a valid image URL'),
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
  return (
    <div className="mb-6">
      <label htmlFor={field.name} className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>
      <select id={field.name} {...field} aria-invalid={Boolean(error)} className="w-full border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 focus:outline-orange-400">
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function useCompanyForm(company = {}) {
  const [uploading, setUploading] = useState(false);
  const form = useForm({
    defaultValues: {
      name: company.name ?? '',
      url: company.url ?? '',
      logoUrl: company.logoUrl ?? '',
      industry: company.industry ?? '',
      employees: company.employees ?? '',
      foundedDate: company.foundedDate ?? '',
      description: company.description ?? '',
      photoUrls: Array.from({ length: 3 }, (_, index) => company.photoUrls?.[index] ?? ''),
      socialLinks: Array.from({ length: 5 }, (_, index) => company.socialLinks?.[index] ?? ''),
    },
    mode: 'onBlur',
    resolver: zodResolver(companySchema),
  });
  return { ...form, uploading, setUploading };
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

export function CompanyDetailsForm({ companyId, uploading, setUploading }) {
  const {
    control,
    formState: { errors, isSubmitting },
    register,
    setValue,
  } = useFormContext();
  const [uploadField, setUploadField] = useState();
  const [uploadProgress, setUploadProgress] = useState();
  const [uploadErrors, setUploadErrors] = useState({});

  const logoUrl = useWatch({ control, name: 'logoUrl' });
  const photoUrls = useWatch({ control, name: 'photoUrls' }) ?? [];

  function setUploadError(field, message = '') {
    setUploadErrors((current) => ({ ...current, [field]: message }));
  }

  async function uploadImage(event, field) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    setUploadError(field);
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setUploadError(field, 'Only JPEG and PNG images are allowed.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError(field, 'Images must be 5 MB or smaller.');
      return;
    }
    setUploadField(field);
    setUploadProgress(undefined);
    setUploading(true);
    try {
      const url = await uploadCompanyImage(companyId, file, ({ progress }) => setUploadProgress(progress));
      setValue(field, url, { shouldDirty: true, shouldValidate: true });
      await showUploadComplete(setUploadProgress);
    } catch {
      setUploadError(field, 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  async function removePhoto(index) {
    const field = `photoUrls.${index}`;
    const path = photoUrls[index].split(/[?#]/, 1)[0];
    const filename = path.split('/').pop();
    const imagePath = `/${companyId}/upload-image/${filename}`;
    const isUploadedPhoto = (url) => {
      const photoPath = url?.split(/[?#]/, 1)[0];
      return photoPath?.endsWith(`/company${imagePath}`) || photoPath?.endsWith(`/companies${imagePath}`);
    };
    const storedPhoto = isUploadedPhoto(path);
    setUploadError(field);
    setUploadField(undefined);
    setUploading(true);
    try {
      if (storedPhoto) {
        await deleteCompanyImage(companyId, filename);
        const { company, setCompanyValue } = useCompanyStore.getState();
        if (company.id === companyId) {
          setCompanyValue('photoUrls', company.photoUrls?.map((url) => isUploadedPhoto(url) ? '' : url) ?? []);
        }
      }
      setValue(
        'photoUrls',
        photoUrls.map((url, photoIndex) => photoIndex === index || (storedPhoto && isUploadedPhoto(url)) ? '' : url),
        { shouldDirty: true, shouldValidate: true },
      );
    } catch {
      setUploadError(field, 'Could not remove photo. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  function renderPhoto(index) {
    const field = `photoUrls.${index}`;
    return (
      <div key={index}>
        <label className="relative flex h-40 cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed border-[#FF8C42]">
          <img
            src={photoUrls[index] || defaultWorkplacePhoto}
            alt={photoUrls[index] ? `Company photo ${index + 1}` : 'Default workplace illustration'}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {uploading && uploadField === field && (
            <UploadProgressRing label="Uploading workplace photo" progress={uploadProgress} />
          )}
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
            onChange={(event) => uploadImage(event, field)}
          />
        </label>
        {photoUrls[index] && (
          <button
            type="button"
            disabled={uploading || isSubmitting}
            onClick={() => removePhoto(index)}
            className="mt-2 text-sm font-medium text-red-600 disabled:opacity-50"
          >
            Remove photo
          </button>
        )}
        {(errors.photoUrls?.[index]?.message || uploadErrors[field]) && (
          <p className="mt-1 text-xs text-red-500">{errors.photoUrls?.[index]?.message || uploadErrors[field]}</p>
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
            <div className="relative h-20 w-20 shrink-0 overflow-hidden">
              <img src={logoUrl || DEFAULT_LOGO} alt="Company logo" className="size-full border object-cover" />
              {uploading && uploadField === 'logoUrl' && (
                <UploadProgressRing label="Uploading company logo" progress={uploadProgress} />
              )}
            </div>
            <label className="flex min-w-0 flex-1 cursor-pointer flex-col items-center border-2 border-dashed border-[#FF8C42] p-6">
              <span className="mt-2 text-sm text-[#FF8C42]">Click to replace logo</span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="sr-only"
                disabled={uploading || isSubmitting}
                onChange={(event) => uploadImage(event, 'logoUrl')}
              />
            </label>
          </div>
          {(errors.logoUrl?.message || uploadErrors.logoUrl) && (
            <p className="mt-1 text-xs text-red-500">{errors.logoUrl?.message || uploadErrors.logoUrl}</p>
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

  return (
    <fieldset disabled={isSubmitting} className="flex flex-col gap-4 lg:flex-row lg:gap-8">
      <SectionHeader title="Social Links" subtitle="Add the full HTTPS address for each of your company social profiles." />
      <div className="flex-1 space-y-6">
        {SOCIAL_PLATFORMS.map((platform) => (
          <TextField key={platform.key} label={platform.label}
            field={register(`socialLinks.${platform.index}`)} placeholder={platform.placeholder}
            error={errors.socialLinks?.[platform.index]?.message} />
        ))}
      </div>
    </fieldset>
  );
}
