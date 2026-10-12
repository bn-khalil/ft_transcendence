// @ts-nocheck

import { useRef, useState } from 'react';
import { Icon } from '../Icons/icons';

import {
  DEFAULT_LOGO,
  DAY_OPTIONS,
  MONTH_OPTIONS,
  YEAR_OPTIONS,
  EMPLOYEE_OPTIONS,
  INDUSTRY_OPTIONS,
} from '../constants';

import {
  SectionHeader,
  SelectField,
  TextField,
} from '../../Shared_components/shared-components';

import { uploadCompanyImage } from '../../../../network/lib/company';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png'];

export function OverviewTab({
  data = {},
  onChange,
  onSave,
  onLogout,
  saving,
  hideSaveButton,
  errors = {},
}) {
  const logoInput = useRef(null);
  const [uploadError, setUploadError] = useState('');

  const [year = '2024', month = '01', day = '01'] = (
    data.foundedDate || ''
  ).split('-');

  // handle changes to the founded date
  const dateChange = (part, value) => {
    const date = {
      year,
      month,
      day,
      [part]: value.padStart(2, '0'),
    };

    onChange(
      'foundedDate',
      `${date.year}-${date.month}-${date.day}`
    );
  };

  // handle image uploads
  const upload = async (event, done) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploadError('');

    if (!IMAGE_TYPES.includes(file.type)) {
      setUploadError('Only JPEG and PNG images are allowed.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError('Images must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }

    // show the selected image immediately
    done(URL.createObjectURL(file));

    if (!data.id) return;

    try {
      const url = await uploadCompanyImage(data.id, file);

      if (url) {
        done(url);
      }
    } catch {
      setUploadError('Image upload failed. Please try again.');
    }
  };

  // update a company photo
  const changePhoto = (index, url) => {
    const photos = [...(data.photoUrls || ['', '', ''])];

    photos[index] = url;

    onChange('photoUrls', photos);
  };

  return (
    <div className="space-y-8">
      {/* company logo */}
      <section className="
      flex
      flex-col
      gap-4
      border-b
      border-gray-200
      pb-8
      lg:flex-row
      lg:gap-8
      ">

        <SectionHeader
          title="Company Logo"
          subtitle="This image will be shown publicly as company logo."
        />

        <div className="flex-1">

          <img
            src={data.logoUrl || DEFAULT_LOGO}
            alt="Company Logo"
            className="mb-4
            h-20
            w-20 
            rounded-xl
            border
            object-cover"
          />

          <div
            onClick={() => logoInput.current?.click()}
            className="flex
            cursor-pointer 
            flex-col items-center 
            border-2 border-dashed 
            border-[#FF8C42] 
            p-6"
          >
            <Icon.Image />

            <p className="
            mt-2 
            text-sm 
            text-[#FF8C42]
            ">
              Click to replace logo
            </p>

            <input
              ref={logoInput}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={(event) =>
                upload(event, (url) => onChange('logoUrl', url))
              }
            />
          </div>

          {errors.logoUrl && (
            <p className="text-xs
            text-red-500">
              {errors.logoUrl}
            </p>
          )}

          {uploadError && (
            <p className="text-xs
            text-red-500">
              {uploadError}
            </p>
          )}

        </div>
      </section>

      {/* company details */}
      <section className="flex 
      flex-col 
      gap-4 
      border-b 
      border-gray-200 
      pb-8 lg:flex-row 
      lg:gap-8">

        <SectionHeader
          title="Company Details"
          subtitle="Introduce your company core info quickly to users."
        />

        <div className="flex-1">

          <TextField
            label="Company Name"
            value={data.name}
            onChange={(value) => onChange('name', value)}
            error={errors.name}
          />

          <TextField
            label="Website"
            value={data.url}
            onChange={(value) => onChange('url', value)}
            placeholder="https://www.company.com"
            error={errors.url}
          />

          <div className="grid 
          gap-4 
          sm:grid-cols-2">

            <SelectField
              label="Employee"
              value={data.employees || 'Not Selected'}
              onChange={(value) => onChange('employees', value)}
              options={EMPLOYEE_OPTIONS}
              error={errors.employees}
            />

            <SelectField
              label="Industry"
              value={data.industry || 'Not Selected'}
              onChange={(value) => onChange('industry', value)}
              options={INDUSTRY_OPTIONS}
              error={errors.industry}
            />

          </div>

          <label className="
          block 
          text-sm 
          font-semibold 
          text-gray-700">
            Date Founded
          </label>

          <div className="
          grid
          grid-cols-3 
          gap-2">

            <SelectField
              value={String(Number(day))}
              onChange={(value) => dateChange('day', value)}
              options={DAY_OPTIONS}
            />

            <SelectField
              value={String(Number(month))}
              onChange={(value) => dateChange('month', value)}
              options={MONTH_OPTIONS}
            />

            <SelectField
              value={year}
              onChange={(value) => dateChange('year', value)}
              options={YEAR_OPTIONS}
            />

          </div>

          {errors.foundedDate && (
            <p className="text-xs text-red-500">
              {errors.foundedDate}
            </p>
          )}

        </div>
      </section>

      {/* about company */}
      <section className="
      flex 
      flex-col 
      gap-4 
      border-b 
      border-gray-200 
      pb-8 
      lg:flex-row 
      lg:gap-8">

        <SectionHeader
          title="About Company"
          subtitle="Brief description for your company."
        />

        <div className="flex-1">

          <label className="mb-2 
          block 
          text-sm 
          font-semibold 
          text-gray-700">
            Description
          </label>

          <textarea
            value={data.description || ''}
            onChange={(event) =>
              onChange('description', event.target.value)
            }
            rows={5}
            maxLength={500}
            placeholder="Tell us about your company..."
            className="w-full resize-none border border-gray-300 p-4 text-sm"
          />

          {errors.description && (
            <p className="
            text-xs 
            text-red-500">
              {errors.description}
            </p>
          )}

        </div>
      </section>

      {/* company photos */}
      <section>

        <SectionHeader
          title="Company Photos"
          subtitle="Update the three photos shown on your company board."
        />

        {errors.photoUrls && (
          <p className="
          text-xs 
          text-red-500">
            {errors.photoUrls}
          </p>
        )}

        <div className="
        grid 
        gap-4 
        sm:grid-cols-3">

          {[0, 1, 2].map((index) => (
            <label
              key={index}
              className="relative 
              flex 
              h-40 
              cursor-pointer 
              items-center 
              justify-center 
              overflow-hidden 
              border-2 
              border-dashed 
              border-[#FF8C42]"
            >

              {data.photoUrls?.[index] ? (
                <img
                  src={data.photoUrls[index]}
                  alt={`Photo ${index + 1}`}
                  className="absolute 
                  inset-0 
                  h-full 
                  w-full 
                  object-cover"
                />
              ) : (
                <>
                  <Icon.Image />

                  <span className="
                  ml-2 
                  text-xs 
                  text-gray-400">
                    Upload Photo
                  </span>
                </>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(event) =>
                  upload(event, (url) => changePhoto(index, url))
                }
              />

            </label>
          ))}

        </div>
      </section>

      {/* action buttons */}
      {!hideSaveButton && (
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="bg-[#FF8C42] 
          px-9 
          py-5 
          font-bold 
          text-white"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      )}

      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="ml-4 
          bg-red-600 
          px-8 
          py-3 
          text-sm 
          font-semibold 
          text-white"
        >
          Logout
        </button>
      )}

    </div>
  );
}

export default OverviewTab;