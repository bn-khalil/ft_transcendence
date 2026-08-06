import React, { useState, useRef } from 'react';
import { API_BASE } from '../../config';
import { Icons } from '../../components/ui/Icons';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { TextField } from '../../components/ui/TextField';
import { SelectField } from '../../components/ui/SelectField';

type OverviewTabProps = {
  data: any;
  onChange: (field: string, value: any) => void;
  onSave: () => void;
  saving?: boolean;
  showToast?: (msg: string, type?: string) => void;
};

export const OverviewTab: React.FC<OverviewTabProps> = ({ data, onChange, onSave, saving, showToast }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [descLength, setDescLength] = useState<number>(data?.description?.length || 0);
  const foundedDate = data?.foundedDate ? new Date(data.foundedDate) : new Date();
  const [day, setDay] = useState(foundedDate.getDate().toString());
  const [month, setMonth] = useState((foundedDate.getMonth() + 1).toString());
  const [year, setYear] = useState(foundedDate.getFullYear().toString());

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const originalUrl = data.logoUrl;
    const localPreview = await new Promise<string | ArrayBuffer | null>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target?.result);
      reader.onerror = () => reject(new Error('Could not read the selected file'));
      reader.readAsDataURL(file);
    });
    onChange('logoUrl', localPreview);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE}/${data.id}/upload-logo`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload failed. File might be too large.');

      const responseText = await res.text();
      let uploadedLogoUrl = responseText.trim();
      if (uploadedLogoUrl.startsWith('"') && uploadedLogoUrl.endsWith('"')) uploadedLogoUrl = uploadedLogoUrl.slice(1, -1);

      if (uploadedLogoUrl.startsWith('http') || uploadedLogoUrl.startsWith('/')) {
        onChange('logoUrl', uploadedLogoUrl);
        showToast?.('Logo updated successfully!', 'success');
      } else {
        throw new Error("Backend didn't return a valid URL");
      }
    } catch (err) {
      console.error('Logo upload error:', err);
      showToast?.('Failed to upload logo', 'error');
      onChange('logoUrl', originalUrl);
    }
  };

  const handleDateChange = (newDay?: string | null, newMonth?: string | null, newYear?: string | null) => {
    const d = newDay || day, m = newMonth || month, y = newYear || year;
    onChange('foundedDate', `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
  };

  const currentYear = new Date().getFullYear();
  const days = Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));
  const months = [
    { value: '1', label: 'January' }, { value: '2', label: 'February' }, { value: '3', label: 'March' },
    { value: '4', label: 'April' }, { value: '5', label: 'May' }, { value: '6', label: 'June' },
    { value: '7', label: 'July' }, { value: '8', label: 'August' }, { value: '9', label: 'September' },
    { value: '10', label: 'October' }, { value: '11', label: 'November' }, { value: '12', label: 'December' },
  ];
  const years = Array.from({ length: 50 }, (_, i) => { const y = currentYear - i; return { value: String(y), label: String(y) }; });
  
  const employeeOptions = [{ value: '1 - 50', label: '1 - 50' }, { value: '51 - 200', label: '51 - 200' }, { value: '201 - 500', label: '201 - 500' }, { value: '501 - 1000', label: '501 - 1000' }, { value: '1000+', label: '1000+' }];
  const industryOptions = [{ value: 'Technology', label: 'Technology' }, { value: 'Finance', label: 'Finance' }, { value: 'Healthcare', label: 'Healthcare' }, { value: 'Education', label: 'Education' }, { value: 'Social & Non-Profit', label: 'Social & Non-Profit' }, { value: 'E-commerce', label: 'E-commerce' }];

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Logo" subtitle="This image will be shown publicly as company logo." />
        <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          
          {data.logoUrl ? (
             <img src={data.logoUrl} alt="Company logo" className="w-20 h-20 rounded-xl object-cover border border-gray-200 shrink-0" />
          ) : (
             <div className="w-20 h-20 rounded-xl bg-gray-50 border border-gray-200 text-gray-300 flex items-center justify-center shrink-0">
                <Icons.CompanyFallback size={32} />
             </div>
          )}

          <div onClick={() => fileInputRef.current?.click()} className="w-full sm:flex-1 border-2 border-dashed border-[#FF8C42] rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-[#FFF8F0] transition-colors min-h-[120px]">
            <Icons.Image />
            <p className="text-sm text-[#FF8C42] font-medium mt-2 text-center"><span className="font-bold">Click to replace</span> or drag and drop</p>
            <p className="text-xs text-gray-400 mt-1 text-center">SVG, PNG, JPG or GIF (max. 400 x 400px)</p>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-8 border-b border-gray-200">
        <SectionHeader title="Company Details" subtitle="Introduce your company core info quickly to users by fill up company details" />
        <div className="flex-1 w-full">
          <TextField label="Company Name" value={data.name || ''} onChange={(v) => onChange('name', v)} />
          <TextField label="Website" value={data.url || ''} onChange={(v) => onChange('url', v)} placeholder="https://www.company.com" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-6">
            <SelectField label="Employee" value={data.employees} onChange={(v) => onChange('employees', v)} options={employeeOptions} />
            <SelectField label="Industry" value={data.industry} onChange={(v) => onChange('industry', v)} options={industryOptions} />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date Founded</label>
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <SelectField label="" value={day} onChange={(v) => { setDay(v); handleDateChange(v, null, null); }} options={days} />
              <SelectField label="" value={month} onChange={(v) => { setMonth(v); handleDateChange(null, v, null); }} options={months} />
              <SelectField label="" value={year} onChange={(v) => { setYear(v); handleDateChange(null, null, v); }} options={years} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 pb-4">
        <SectionHeader title="About Company" subtitle="Brief description for your company. URLs are hyperlinked." />
        <div className="flex-1 w-full">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea value={data.description || ''} onChange={(e) => { onChange('description', (e.target as HTMLTextAreaElement).value); setDescLength((e.target as HTMLTextAreaElement).value.length); }} rows={5} maxLength={500} className="w-full border border-gray-300 rounded-t-lg px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#FF8C42] focus:ring-1 focus:ring-[#FF8C42] transition-colors resize-none placeholder-gray-400" />
          <div className="border border-t-0 border-gray-300 rounded-b-lg px-3 py-2 flex flex-wrap items-center gap-4 bg-white">
            <button className="text-gray-400 hover:text-gray-600 transition-colors p-1"><Icons.Smile /></button>
            <button className="text-gray-400 hover:text-gray-600 transition-colors p-1"><Icons.Bold /></button>
            <button className="text-gray-400 hover:text-gray-600 transition-colors p-1"><Icons.Italic /></button>
            <button className="text-gray-400 hover:text-gray-600 transition-colors p-1"><Icons.List /></button>
            <button className="text-gray-400 hover:text-gray-600 transition-colors p-1"><Icons.Link /></button>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-xs text-gray-400">Maximum 500 characters</span>
            <span className="text-xs text-gray-400">{descLength} / 500</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <button onClick={onSave} disabled={saving} className="w-full sm:w-auto bg-[#FF8C42] hover:bg-[#e67d3a] disabled:opacity-60 text-white px-8 py-3 rounded-lg text-sm font-semibold transition-colors min-w-[160px]">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};
