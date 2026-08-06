import React from 'react';
import { Icons } from './Icons';

type Option = { value: string | number; label: string };

type SelectFieldProps = {
  label?: string;
  value?: string | number;
  onChange: (v: any) => void;
  options: Option[];
};

export const SelectField: React.FC<SelectFieldProps> = ({ label, value, onChange, options }) => (
  <div className="mb-6 w-full">
    {label && <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>}
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange((e.target as HTMLSelectElement).value)}
        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-700 appearance-none bg-white outline-none focus:border-[#FF8C42] focus:ring-1 focus:ring-[#FF8C42] transition-colors"
      >
        {options.map((opt, i) => (
          <option key={i} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"><Icons.ChevronDown /></div>
    </div>
  </div>
);
