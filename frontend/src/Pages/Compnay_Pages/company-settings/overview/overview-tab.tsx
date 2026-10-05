//@ts-nocheck
import { useRef, useEffect } from 'react';
import { Icon } from '../Icons/icons';
import { DEFAULT_LOGO, DAY_OPTIONS, MONTH_OPTIONS, YEAR_OPTIONS, EMPLOYEE_OPTIONS, INDUSTRY_OPTIONS, API_BASE } from '../constants';
import { SectionHeader, SelectField, TextField } from '../../Shared_components/shared-components';

export function OverviewTab({ data = {}, onChange, onSave, onLogout, saving, hideSaveButton = false, errors = {} }) {
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!data.employees) onChange('employees', '1 - 50');
    if (!data.industry) onChange('industry', 'Technology');
  }, []);

  let dateParts = (data.foundedDate || '2024-01-01').split('-');
  let year = dateParts[0] || '2024';
  let month = dateParts[1] || '1';
  let day = dateParts[2] || '1';

  const handleDateChange = (type, val) => {
    let d = type === 'day' ? val : day;
    let m = type === 'month' ? val : month;
    let y = type === 'year' ? val : year;

    // If month or day is 1 digit, add '0' (e.g. '5' becomes '05')
    if (d.length === 1) d = '0' + d;
    if (m.length === 1) m = '0' + m;

    onChange('foundedDate', `${y}-${m}-${d}`);
  };

  const handleImageUpload = async (e, callback) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    callback(previewUrl);

    if (data?.id) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch(`${API_BASE}/${data.id}/upload-image`, {
          method: 'POST',
          body: formData,
        });

        if (res.ok) {
          const result = await res.json();
          if (result?.url) {
            callback(result.url);
          }
        }
      } catch (err) {
        console.error('Image upload failed:', err);
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Logo Section */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Logo" subtitle="This image will be shown publicly as company logo." />
        <div className="flex-1 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
          <img
            src={data.logoUrl || DEFAULT_LOGO}
            alt="Company logo"
            className={`w-20 h-20 rounded-xl object-cover border ${errors.logoUrl ? 'border-red-500' : 'border-gray-200'} shrink-0`}
          />
          <div className="flex-1 w-full">
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`w-full border-2 border-dashed ${errors.logoUrl ? 'border-red-500 bg-red-50/20' : 'border-[#FF8C42]'} p-4 sm:p-6 flex flex-col items-center justify-center cursor-pointer`}
            >
              <Icon.Image />
              <p className="text-sm text-[#FF8C42] font-medium mt-2">Click to replace logo</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e, (url) => onChange('logoUrl', url))}
              />
            </div>
            {errors.logoUrl && <p className="text-red-500 text-xs mt-1">{errors.logoUrl}</p>}
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Details" subtitle="Introduce your company core info quickly to users." />
        <div className="flex-1 space-y-2">
          <TextField label="Company Name" value={data.name || ''} onChange={(v) => onChange('name', v)} error={errors.name} />
          <TextField label="Website" value={data.url || ''} onChange={(v) => onChange('url', v)} placeholder="https://www.company.com" error={errors.url} />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField 
              label="Employee" 
              value={data.employees || '1 - 50'} 
              onChange={(v) => onChange('employees', v)} 
              options={EMPLOYEE_OPTIONS} 
              error={errors.employees} 
            />
            <SelectField 
              label="Industry" 
              value={data.industry || 'Technology'} 
              onChange={(v) => onChange('industry', v)} 
              options={INDUSTRY_OPTIONS} 
              error={errors.industry} 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date Founded</label>
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <SelectField value={String(Number(day))} onChange={(v) => handleDateChange('day', v)} options={DAY_OPTIONS} />
              <SelectField value={String(Number(month))} onChange={(v) => handleDateChange('month', v)} options={MONTH_OPTIONS} />
              <SelectField value={year} onChange={(v) => handleDateChange('year', v)} options={YEAR_OPTIONS} />
            </div>
            {errors.foundedDate && <p className="text-red-500 text-xs mt-1">{errors.foundedDate}</p>}
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="About Company" subtitle="Brief description for your company." />
        <div className="flex-1">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea
            value={data.description || ''}
            onChange={(e) => onChange('description', e.target.value)}
            rows={5}
            maxLength={500}
            placeholder="Tell us about your company..."
            className={`w-full border ${errors.description ? 'border-red-500' : 'border-gray-300'} p-4 text-sm outline-none focus:outline-none focus:ring-0 resize-none`}
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <SectionHeader title="Company Photos" subtitle="Update the three photos shown on your company board." />
        {errors.photoUrls && <p className="text-red-500 text-xs">{errors.photoUrls}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[0, 1, 2].map((i) => {
            const photo = data.photoUrls?.[i] || '';
            return (
              <label key={i} className="relative flex h-36 sm:h-40 cursor-pointer items-center justify-center  border-2 border-dashed border-[#FF8C42] overflow-hidden">
                {photo ? (
                  <img src={photo} alt={`Photo ${i + 1}`} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center">
                    <Icon.Image />
                    <span className="text-xs text-gray-400 mt-1">Upload Photo</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleImageUpload(e, (url) => {
                      const next = [...(data.photoUrls || ['', '', ''])];
                      next[i] = url;
                      onChange('photoUrls', next);
                    });
                  }}
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* 5. Save & Logout Buttons */}
      {!hideSaveButton && (
        <div className="flex justify-end pt-9 pb-9">
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="w-full sm:w-auto bg-[#FF8C42] text-white px-9 py-5 text"
          >
            {saving ? 
            'Saving...' : 
            'Save Changes'
          }
          </button>
        </div>
      )}





        <div className="pt-8 pb-8 border-t border-gray-200">
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-sm font-semibold transition-colors cursor-pointer shadow-sm"
            >
              Logout
            </button>
          )}
        </div>



    </div>
  );
}




export default OverviewTab;
