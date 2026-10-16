import { useState } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { Icon } from '../Icons/icons';
import {
  DAY_OPTIONS,
  DEFAULT_LOGO,
  EMPLOYEE_OPTIONS,
  INDUSTRY_OPTIONS,
  MONTH_OPTIONS,
  YEAR_OPTIONS,
  type CompanyProfileValues,
} from '../constants';
import { FormSelectField, FormTextField, SectionHeader } from '../form-components';
import { uploadCompanyImage } from '../../../../network/lib/company';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

type OverviewTabProps = {
  companyId?: string;
  hideSaveButton?: boolean;
  onLogout?: () => void;
  saving?: boolean;
};

type DatePart = 'day' | 'month' | 'year';
type FieldError = { message?: string };

function getErrorMessage(error: unknown) {
  return typeof error === 'object' && error && 'message' in error
    ? String(error.message)
    : undefined;
}

export function OverviewTab({ companyId, hideSaveButton = false, onLogout, saving = false }: OverviewTabProps) {
  const {
    control,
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
    const next = { year, month, day, [part]: value };
    const formattedDate = `${next.year}-${next.month.padStart(2, '0')}-${next.day.padStart(2, '0')}`;

    setValue('foundedDate', formattedDate, {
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
    const nextPhotos = Array.from({ length: 3 }, (_, photoIndex) => photoUrls[photoIndex] ?? '');
    nextPhotos[index] = url;
    setValue('photoUrls', nextPhotos, {
      shouldDirty: true,
      shouldValidate: Boolean(errors.photoUrls),
    });
  };

  const photoError = getErrorMessage(errors.photoUrls);
  const photoErrors = errors.photoUrls as unknown as FieldError[] | undefined;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-gray-200 pb-8 lg:flex-row lg:gap-8">
        <SectionHeader title="Company Logo" subtitle="This image will be shown publicly as your company logo." />
        <div className="flex-1">
          <img src={logoUrl || DEFAULT_LOGO} alt="Company logo" className="mb-4 h-20 w-20 rounded-xl border object-cover" />
          <label className="flex cursor-pointer flex-col items-center border-2 border-dashed border-[#FF8C42] p-6">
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
          {(getErrorMessage(errors.logoUrl) || uploadErrors.logo) && (
            <p className="mt-1 text-xs text-red-500">{getErrorMessage(errors.logoUrl) || uploadErrors.logo}</p>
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
              <FormTextField label="Company Name" value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
            )}
          />
          <Controller
            name="url"
            control={control}
            render={({ field, fieldState }) => (
              <FormTextField label="Website" value={field.value} onChange={field.onChange} placeholder="https://www.company.com" error={fieldState.error?.message} />
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="employees"
              control={control}
              render={({ field, fieldState }) => (
                <FormSelectField label="Company Size" value={field.value} onChange={field.onChange} options={EMPLOYEE_OPTIONS} error={fieldState.error?.message} />
              )}
            />
            <Controller
              name="industry"
              control={control}
              render={({ field, fieldState }) => (
                <FormSelectField label="Industry" value={field.value} onChange={field.onChange} options={INDUSTRY_OPTIONS} error={fieldState.error?.message} />
              )}
            />
          </div>
          <p className="mb-2 block text-sm font-semibold text-gray-700">Date Founded</p>
          <div className="grid grid-cols-3 gap-2">
            <FormSelectField value={day ? String(Number(day)) : ''} onChange={(value) => updateFoundedDate('day', value)} options={[{ value: '', label: 'Day' }, ...DAY_OPTIONS]} />
            <FormSelectField value={month ? String(Number(month)) : ''} onChange={(value) => updateFoundedDate('month', value)} options={[{ value: '', label: 'Month' }, ...MONTH_OPTIONS]} />
            <FormSelectField value={year} onChange={(value) => updateFoundedDate('year', value)} options={[{ value: '', label: 'Year' }, ...YEAR_OPTIONS]} />
          </div>
          {getErrorMessage(errors.foundedDate) && <p className="mt-1 text-xs text-red-500">{getErrorMessage(errors.foundedDate)}</p>}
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
          {getErrorMessage(errors.description) && <p className="mt-1 text-xs text-red-500">{getErrorMessage(errors.description)}</p>}
        </div>
      </section>

      <section>
        <SectionHeader title="Company Photos" subtitle="Update the three photos shown on your company profile." />
        {photoError && <p className="mb-2 text-xs text-red-500">{photoError}</p>}
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((index) => {
            const uploadErrorKey = `photo-${index}`;
            return (
              <div key={index}>
                <label className="relative flex h-40 cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed border-[#FF8C42]">
                  {photoUrls[index] ? (
                    <img src={photoUrls[index]} alt={`Company photo ${index + 1}`} className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <><Icon.Image /><span className="ml-2 text-xs text-gray-400">Upload Photo</span></>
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
                {(photoErrors?.[index]?.message || uploadErrors[uploadErrorKey]) && (
                  <p className="mt-1 text-xs text-red-500">{photoErrors?.[index]?.message || uploadErrors[uploadErrorKey]}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {!hideSaveButton && (
        <button type="submit" disabled={saving} className="bg-[#FF8C42] px-9 py-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      )}
      {onLogout && (
        <button type="button" onClick={onLogout} className="ml-4 bg-red-600 px-8 py-3 text-sm font-semibold text-white">
          Logout
        </button>
      )}
    </div>
  );
}

export default OverviewTab;
