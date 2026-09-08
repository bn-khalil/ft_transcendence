import type { FC } from 'react';
import { Icon } from './icons';
import type { SectionHeaderProps, SelectFieldProps, TextFieldProps } from './types';

export const SectionHeader: FC<SectionHeaderProps> = ({ title, subtitle }) => (
  <div className="w-full lg:w-64 shrink-0 mb-4 lg:mb-0">
    <h3 className="text-base font-bold text-gray-800 mb-1">{title}</h3>
    <p className="text-sm text-gray-500 leading-relaxed">{subtitle}</p>
  </div>
);

export const TextField: FC<TextFieldProps> = ({ label, value, onChange, placeholder, type = 'text' }) => (
  <div className="mb-6">
    <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#FF8C42] focus:ring-1 focus:ring-[#FF8C42] transition-colors placeholder-gray-400"
    />
  </div>
);

export const SelectField: FC<SelectFieldProps> = ({ label, value, onChange, options }) => (
  <div className="mb-6 w-full">
    {label && <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>}
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-700 appearance-none bg-white outline-none focus:border-[#FF8C42] focus:ring-1 focus:ring-[#FF8C42] transition-colors"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
        <Icon.ChevronDown />
      </div>
    </div>
  </div>
);
