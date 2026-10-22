import { useState } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { Icon } from './Icons';
import {
  DAY_OPTIONS,
  defaultWorkplacePhoto,
  showDefaultWorkplacePhoto,
  DEFAULT_LOGO,
  EMPLOYEE_OPTIONS,
  INDUSTRY_OPTIONS,
  MONTH_OPTIONS,
  YEAR_OPTIONS,
  type CompanyProfileValues,
} from '../companyForm';
import { SelectField, TextField, SectionHeader } from './FormFields';
import { uploadCompanyImage } from '../../../network/lib/company';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

type CompanyDetailsFormProps = {
  companyId?: string;
  hideSaveButton?: boolean;
  logoBesideUpload?: boolean;
  onLogout?: () => void;
  saving?: boolean;
};

type DatePart = 'day' | 'month' | 'year';

export function CompanyDetailsForm({ companyId, hideSaveButton = false, logoBesideUpload = false, onLogout, saving = false }: CompanyDetailsFormProps) {
  const {
    control,
    getValues,
    formState: { errors },
    register,
    setValue,
  } = useFormContext<CompanyProfileValues>();
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});

  const logoUrl = useWatch({ control, name: 'logoUrl' });
  const photoUrls = useWatch({ control, name: 'photoUrls' }) ?? [];
  const foundedDate = useWatch({ control, name: 'foundedDate' });
  const [year = '', month = '', day = ''] = (foundedDate || '--').split('-');

  const setUploadError = (field: string, message = '') => {
    setUploadErrors((current) => ({ ...current, [field]: message }));
  };

  const updateFoundedDate = (part: DatePart, value: string) => {
    const next = { year, month: month === '00' ? '' : month, day: day === '00' ? '' : day, [part]: value };
    let date = '';
    if (next.year || next.month || next.day) {
      const monthValue = next.month ? next.month.padStart(2, '0') : '';
      const dayValue = next.day ? next.day.padStart(2, '0') : '';
      date = `${next.year}-${monthValue}-${dayValue}`;
    }

    setValue('foundedDate', date, {
      shouldDirty: true,
      shouldValidate: Boolean(errors.foundedDate),
    });
  };

  const uploadImage = async (file: File, errorField: string, onUpload: (url: string) => void) => {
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

  const changePhoto = (index: number, url: string) => {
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
          <div className={`flex gap-4 ${logoBesideUpload ? 'items-center' : 'flex-col'}`}>
            <img src={logoUrl || DEFAULT_LOGO} alt="Company logo" className={`h-20 w-20 shrink-0 border object-cover ${logoBesideUpload ? 'rounded-none' : 'rounded-xl'}`} />
            <label className="flex min-w-0 flex-1 cursor-pointer flex-col items-center border-2 border-dashed border-[#FF8C42] p-6">
              <Icon.Image />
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
            className="w-full resize-none border border-gray-300 p-4 text-sm"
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
                    <span className="relative z-10 flex items-center rounded bg-white/90 px-3 py-2 text-[#FF8C42]">
                      <Icon.Image /><span className="ml-2 text-xs">Upload Photo</span>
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
                {photoUrls[index] && (
                  <button
                    type="button"
                    disabled={saving}
                    aria-label={`Remove workplace photo ${index + 1}`}
                    onClick={() => {
                      changePhoto(index, '');
                      setUploadError(uploadErrorKey);
                    }}
                    className="mt-2 text-sm font-semibold text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                  >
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

      {(!hideSaveButton || onLogout) && (
        <div className="flex flex-col gap-6 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          {!hideSaveButton && (
            <button
              type="submit"
              disabled={saving}
              className="bg-[#FF8C42] px-8 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
          {onLogout && (
            <button type="button" onClick={onLogout} className="bg-red-600 px-8 py-3 text-sm font-semibold text-white">
              Logout
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default CompanyDetailsForm;
