import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { useForm, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { uploadCompanyImage } from '../../network/lib/company';
import defaultWorkplacePhoto from '../../assets/default-workplace.svg';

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
  bio: z.string(),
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
    <div className="min-w-0">
      <h3 className="hp-heading mb-1 text-base">{title}</h3>
      <p className="text-sm leading-relaxed text-[var(--hp-muted)]">{subtitle}</p>
    </div>
  );
}

function TextField({ label, field, placeholder, type = 'text', max, error }) {
  return (
    <div className="min-w-0">
      <label htmlFor={field.name} className="mb-2 block text-sm font-semibold">{label}</label>
      <input
        id={field.name}
        type={type}
        max={max}
        {...field}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${field.name}-error` : undefined}
        className="hp-input w-full"
      />
      {error && <p id={`${field.name}-error`} className="mt-1.5 text-sm text-rose-800">{error}</p>}
    </div>
  );
}

function SelectField({ label, field, options, error }) {
  return (
    <div className="min-w-0">
      <label htmlFor={field.name} className="mb-2 block text-sm font-semibold">{label}</label>
      <select id={field.name} {...field} aria-invalid={Boolean(error)} aria-describedby={error ? `${field.name}-error` : undefined} className="hp-input w-full">
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {error && <p id={`${field.name}-error`} className="mt-1.5 text-sm text-rose-800">{error}</p>}
    </div>
  );
}

export function companyFormValues(company = {}) {
  return {
      name: company.name ?? '',
      bio: company.bio ?? '',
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

export function useCompanyForm(company = {}) {
  const [uploading, setUploading] = useState(false);
  const form = useForm({
    defaultValues: companyFormValues(company),
    mode: 'onBlur',
    resolver: zodResolver(companySchema),
  });
  return { ...form, uploading, setUploading };
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

export function CompanyDetailsForm({ companyId, uploading, setUploading, onboarding }) {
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
  const description = useWatch({ control, name: 'description' }) ?? '';
  const photoUrls = useWatch({ control, name: 'photoUrls' }) ?? [];

  function setUploadError(field, message = '') {
    setUploadErrors((current) => ({ ...current, [field]: message }));
  }

  async function uploadImage(event, field) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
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

  function renderPhoto(index) {
    const field = `photoUrls.${index}`;
    return (
      <div key={index}>
        <label className="relative flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-[var(--hp-line)] bg-[var(--hp-canvas)] outline-offset-4 hover:bg-[var(--hp-accent-wash)] focus-within:outline-2 focus-within:outline-[var(--hp-accent-ink)]">
          {photoUrls[index] ? (
            <img src={photoUrls[index]} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : <ImagePlus size={24} aria-hidden="true" className="mb-5 text-[var(--hp-accent-ink)]" />}
          {uploading && uploadField === field && (
            <UploadProgressRing label="Uploading workplace photo" progress={uploadProgress} />
          )}
          <span className="absolute inset-x-1 bottom-1 z-10 rounded bg-[var(--hp-surface)] px-2 py-1.5 text-center text-xs font-semibold">
            {photoUrls[index] ? 'Replace' : 'Upload'} photo {index + 1}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            className="sr-only"
            disabled={uploading || isSubmitting}
            onChange={(event) => uploadImage(event, field)}
          />
        </label>
        {(errors.photoUrls?.[index]?.message || uploadErrors[field]) && (
          <p className="mt-1.5 text-sm text-rose-800">{errors.photoUrls?.[index]?.message || uploadErrors[field]}</p>
        )}
      </div>
    );
  }

  return (
    <fieldset disabled={isSubmitting} className="min-w-0 space-y-6">
      <section className="grid gap-4 border-b border-[var(--hp-line)] pb-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8">
        <SectionHeader title="Company logo" subtitle={onboarding ? 'Required. Use a JPEG or PNG, up to 5 MB.' : 'Use a JPEG or PNG, up to 5 MB.'} />
        <div className="min-w-0 space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-[var(--hp-line)] bg-[var(--hp-canvas)] sm:size-20">
              <img src={logoUrl || DEFAULT_LOGO} alt={logoUrl ? "Current company logo" : ""} className="size-full object-cover" />
              {uploading && uploadField === 'logoUrl' && (
                <UploadProgressRing label="Uploading company logo" progress={uploadProgress} />
              )}
            </div>
            <label className="hp-secondary cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--hp-accent-ink)]">
              <ImagePlus size={16} aria-hidden="true" /> {logoUrl ? "Replace logo" : "Upload logo"}
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="sr-only"
                disabled={uploading || isSubmitting}
                aria-invalid={Boolean(errors.logoUrl?.message || uploadErrors.logoUrl)}
                aria-describedby={errors.logoUrl?.message || uploadErrors.logoUrl ? 'company-logo-error' : undefined}
                onChange={(event) => uploadImage(event, 'logoUrl')}
              />
            </label>
          </div>
          {(errors.logoUrl?.message || uploadErrors.logoUrl) && (
            <p id="company-logo-error" className="mt-1.5 text-sm text-rose-800">{errors.logoUrl?.message || uploadErrors.logoUrl}</p>
          )}
        </div>
      </section>

      <section className="grid gap-4 border-b border-[var(--hp-line)] pb-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8">
        <SectionHeader title="Company details" subtitle="Help candidates identify your business." />
        <div className="min-w-0 space-y-4">
          <TextField label="Company name (required)" field={register('name')} error={errors.name?.message} />
          {!onboarding && <>
            <TextField label="Website" field={register('url')} placeholder="https://www.company.com" error={errors.url?.message} />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField label="Company size" field={register('employees')} options={EMPLOYEE_OPTIONS} error={errors.employees?.message} />
              <SelectField label="Industry" field={register('industry')} options={INDUSTRY_OPTIONS} error={errors.industry?.message} />
            </div>
            <TextField label="Date founded" type="date" max={todayDate()} field={register('foundedDate')} error={errors.foundedDate?.message} />
          </>}
        </div>
      </section>

      <section className={`grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8 ${onboarding ? '' : 'border-b border-[var(--hp-line)] pb-6'}`}>
        <SectionHeader title="About the company" subtitle="Describe your work and what candidates should know." />
        <div className="min-w-0 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <label className="block text-sm font-semibold" htmlFor="company-description">Description (required)</label>
            <span id="company-description-limit" className="text-xs tabular-nums text-[var(--hp-muted)]">{description.length}/500</span>
          </div>
          <textarea
            id="company-description"
            aria-required="true"
            aria-invalid={Boolean(errors.description?.message)}
            aria-describedby={errors.description?.message ? "company-description-limit company-description-error" : "company-description-limit"}
            {...register('description')}
            rows={5}
            maxLength={500}
            placeholder="What does your company do, and what should candidates know?"
            className="hp-input w-full resize-y"
          />
          {errors.description?.message && <p id="company-description-error" className="mt-1.5 text-sm text-rose-800">{errors.description?.message}</p>}
        </div>
      </section>

      {!onboarding && <section id="company-workplace" tabIndex={-1} className="scroll-mt-4 space-y-4">
        <SectionHeader title="Workplace photos" subtitle="Add up to three photos to your company profile." />
        {errors.photoUrls?.message && <p className="text-sm text-rose-800">{errors.photoUrls.message}</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[0, 1, 2].map(renderPhoto)}
        </div>
      </section>}
    </fieldset>
  );
}


export function SocialLinksForm() {
  const { register, formState: { errors, isSubmitting } } = useFormContext();

  return (
    <fieldset disabled={isSubmitting} className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8">
      <SectionHeader title="Social profiles" subtitle="Add the full HTTPS address for each account you want to show." />
      <div className="min-w-0 space-y-4">
        {SOCIAL_PLATFORMS.map((platform) => (
          <TextField key={platform.key} label={platform.label}
            field={register(`socialLinks.${platform.index}`)} placeholder={platform.placeholder}
            error={errors.socialLinks?.[platform.index]?.message} />
        ))}
      </div>
    </fieldset>
  );
}
