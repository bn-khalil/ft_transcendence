import { useRef, useState, type ChangeEvent, type FC } from 'react';
import { Icon } from './icons';
import { API_BASE, DEFAULT_LOGO, DAY_OPTIONS, MONTH_OPTIONS, YEAR_OPTIONS, EMPLOYEE_OPTIONS, INDUSTRY_OPTIONS, MAX_COMPANY_PHOTOS } from './constants';
import { SectionHeader, SelectField, TextField } from './shared-components';
import type { OverviewTabProps } from './types';

export const OverviewTab: FC<OverviewTabProps> = ({ data, onChange, onSave, saving, showToast }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photosInputRef = useRef<HTMLInputElement>(null);
  const [descLength, setDescLength] = useState(data.description?.length || 0);

  const foundedDate = data.foundedDate ? new Date(data.foundedDate) : new Date();
  const [day, setDay] = useState(foundedDate.getDate().toString());
  const [month, setMonth] = useState((foundedDate.getMonth() + 1).toString());
  const [year, setYear] = useState(foundedDate.getFullYear().toString());

  const handleDateChange = (newDay: string | null, newMonth: string | null, newYear: string | null) => {
    const d = newDay ?? day;
    const m = newMonth ?? month;
    const y = newYear ?? year;
    onChange('foundedDate', `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !data.id) return;

    const originalUrl = data.logoUrl;
    const localPreview = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target?.result as string);
      reader.onerror = () => reject(new Error('Could not read the selected file'));
      reader.readAsDataURL(file);
    });

    onChange('logoUrl', localPreview);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE}/${data.id}/upload-logo`, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed. File might be too large.');

      const uploadedLogoUrl = (await res.text()).trim().replace(/^"|"$/g, '');
      if (!uploadedLogoUrl.startsWith('http') && !uploadedLogoUrl.startsWith('/')) {
        throw new Error("Backend didn't return a valid URL");
      }

      onChange('logoUrl', uploadedLogoUrl);
      showToast('Logo updated successfully!', 'success');
    } catch (err) {
      console.error('Logo upload error:', err);
      showToast('Failed to upload logo', 'error');
      onChange('logoUrl', originalUrl);
    }
  };

  const handlePhotosChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, MAX_COMPANY_PHOTOS - data.photoUrls.length);
    if (!files.length) return;

    Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(new Error('Could not read the selected image'));
            reader.readAsDataURL(file);
          }),
      ),
    )
      .then((photos) => onChange('photoUrls', [...data.photoUrls, ...photos].slice(0, MAX_COMPANY_PHOTOS)))
      .catch(() => showToast('Could not read one of the selected images', 'error'));

    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    onChange('photoUrls', data.photoUrls.filter((_, photoIndex) => photoIndex !== index));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Logo" subtitle="This image will be shown publicly as company logo." />
        <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <img
            src={data.logoUrl || DEFAULT_LOGO}
            alt="Company logo"
            className="w-20 h-20 rounded-xl object-cover border border-gray-200 shrink-0"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full sm:flex-1 border-2 border-dashed border-[#FF8C42] rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-[#FFF8F0] transition-colors min-h-[120px]"
          >
            <Icon.Image />
            <p className="text-sm text-[#FF8C42] font-medium mt-2 text-center">
              <span className="font-bold">Click to replace</span> or drag and drop
            </p>
            <p className="text-xs text-gray-400 mt-1 text-center">SVG, PNG, JPG or GIF (max. 400 x 400px)</p>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Photos" subtitle="Choose up to three photos to show on your company profile." />
        <div className="flex-1 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {data.photoUrls.map((photo, index) => (
              <div key={`${photo}-${index}`} className="relative aspect-video rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <img src={photo} alt={`Company photo ${index + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  aria-label={`Remove company photo ${index + 1}`}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                >
                  <Icon.X />
                </button>
              </div>
            ))}
            {data.photoUrls.length < MAX_COMPANY_PHOTOS && (
              <button
                type="button"
                onClick={() => photosInputRef.current?.click()}
                className="aspect-video border-2 border-dashed border-[#FF8C42] rounded-lg flex flex-col items-center justify-center text-[#FF8C42] hover:bg-[#FFF8F0] transition-colors"
              >
                <Icon.Image />
                <span className="text-sm font-medium mt-2">Add photo</span>
              </button>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-2">{data.photoUrls.length} / {MAX_COMPANY_PHOTOS} photos selected</p>
          <input ref={photosInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePhotosChange} />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Details" subtitle="Introduce your company core info quickly to users by fill up company details" />
        <div className="flex-1 w-full">
          <TextField label="Company Name" value={data.name} onChange={(v) => onChange('name', v)} />
          <TextField label="Website" value={data.url} onChange={(v) => onChange('url', v)} placeholder="https://www.company.com" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-6">
            <SelectField label="Employee" value={data.employees} onChange={(v) => onChange('employees', v)} options={EMPLOYEE_OPTIONS} />
            <SelectField label="Industry" value={data.industry} onChange={(v) => onChange('industry', v)} options={INDUSTRY_OPTIONS} />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date Founded</label>
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <SelectField value={day} onChange={(v) => { setDay(v); handleDateChange(v, null, null); }} options={DAY_OPTIONS} />
              <SelectField value={month} onChange={(v) => { setMonth(v); handleDateChange(null, v, null); }} options={MONTH_OPTIONS} />
              <SelectField value={year} onChange={(v) => { setYear(v); handleDateChange(null, null, v); }} options={YEAR_OPTIONS} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-4">
        <SectionHeader title="About Company" subtitle="Brief description for your company. URLs are hyperlinked." />
        <div className="flex-1 w-full">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea
            value={data.description}
            onChange={(e) => { onChange('description', e.target.value); setDescLength(e.target.value.length); }}
            rows={5}
            maxLength={500}
            className="w-full border border-gray-300 rounded-t-lg px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#FF8C42] focus:ring-1 focus:ring-[#FF8C42] transition-colors resize-none placeholder-gray-400"
          />
          <div className="border border-t-0 border-gray-300 rounded-b-lg px-3 py-2 flex flex-wrap items-center gap-4 bg-white">
            {[Icon.Smile, Icon.Bold, Icon.Italic, Icon.List, Icon.Link].map((Ic, idx) => (
              <button key={idx} className="text-gray-400 hover:text-gray-600 transition-colors p-1"><Ic /></button>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-xs text-gray-400">Maximum 500 characters</span>
            <span className="text-xs text-gray-400">{descLength} / 500</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <button
          onClick={onSave}
          disabled={saving}
          className="w-full sm:w-auto bg-[#FF8C42] hover:bg-[#e67d3a] disabled:opacity-60 text-white px-8 py-3 rounded-lg text-sm font-semibold transition-colors min-w-[160px]"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};
