import { useRef } from 'react';
import { Icon } from './icons';
import { DEFAULT_LOGO, DAY_OPTIONS, MONTH_OPTIONS, YEAR_OPTIONS, EMPLOYEE_OPTIONS, INDUSTRY_OPTIONS } from './constants';
import { SectionHeader, SelectField, TextField } from './shared-components';

export function OverviewTab({ data = {}, onChange, onSave, saving, hideSaveButton = false }: any) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [year = '2024', month = '1', day = '1'] = (data.foundedDate || '').split('-');

  const handleDateChange = (type: 'year' | 'month' | 'day', val: string) => {
    const d = type === 'day' ? val : day;
    const m = type === 'month' ? val : month;
    const y = type === 'year' ? val : year;
    onChange('foundedDate', `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
  };

  const readImage = (e: any, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 2 * 1024 * 1024) return;
    
    const reader = new FileReader();
    reader.onload = () => callback(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8">
      {/* 1. Logo Section */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Logo" subtitle="This image will be shown publicly as company logo." />
        <div className="flex-1 flex items-center gap-6">
          <img
            src={data.logoUrl || DEFAULT_LOGO}
            alt="Company logo"
            className="w-20 h-20 rounded-xl object-cover border border-gray-200 shrink-0"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 border-2 border-dashed border-[#FF8C42] rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer"
          >
            <Icon.Image />
            <p className="text-sm text-[#FF8C42] font-medium mt-2">Click to replace logo</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => readImage(e, (base64) => onChange('logoUrl', base64))}
            />
          </div>
        </div>
      </div>

      {/* 2. Company Details Section */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Details" subtitle="Introduce your company core info quickly to users." />
        <div className="flex-1 space-y-2">
          <TextField label="Company Name" value={data.name || ''} onChange={(v: string) => onChange('name', v)} />
          <TextField label="Website" value={data.url || ''} onChange={(v: string) => onChange('url', v)} placeholder="https://www.company.com" />
          
          <div className="grid grid-cols-2 gap-4">
            <SelectField label="Employee" value={data.employees || ''} onChange={(v: string) => onChange('employees', v)} options={EMPLOYEE_OPTIONS} />
            <SelectField label="Industry" value={data.industry || ''} onChange={(v: string) => onChange('industry', v)} options={INDUSTRY_OPTIONS} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date Founded</label>
            <div className="grid grid-cols-3 gap-4">
              <SelectField value={String(Number(day))} onChange={(v: string) => handleDateChange('day', v)} options={DAY_OPTIONS} />
              <SelectField value={String(Number(month))} onChange={(v: string) => handleDateChange('month', v)} options={MONTH_OPTIONS} />
              <SelectField value={year} onChange={(v: string) => handleDateChange('year', v)} options={YEAR_OPTIONS} />
            </div>
          </div>
        </div>
      </div>

      {/* 3. About Company Section */}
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
            className="w-full border border-gray-300 rounded-lg p-4 text-sm outline-none focus:outline-none focus:ring-0 resize-none"
          />
        </div>
      </div>

      {/* 4. Company Photos Section */}
      <div className="flex flex-col gap-4">
        <SectionHeader title="Company Photos" subtitle="Update the three photos shown on your company board." />
        <div className="grid grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => {
            const photo = data.photoUrls?.[i] || '';
            return (
              <label key={i} className="relative flex h-40 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-[#FF8C42] overflow-hidden">
                {photo ? (
                  <img src={photo} alt={`Photo ${i + 1}`} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <span className="text-sm text-[#FF8C42]">Choose photo {i + 1}</span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => readImage(e, (base64) => {
                    const updated = [...(data.photoUrls || ['', '', ''])];
                    updated[i] = base64;
                    onChange('photoUrls', updated);
                  })}
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* 5. Save Button */}
      {!hideSaveButton && (
        <div className="flex justify-end pt-8 border-t border-gray-200">
          <button
            onClick={onSave}
            disabled={saving}
            className="bg-[#FF8C42] text-white px-8 py-3 rounded-lg text-sm font-semibold hover:bg-[#e67d3a] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}
    </div>
  );
}

export default OverviewTab;