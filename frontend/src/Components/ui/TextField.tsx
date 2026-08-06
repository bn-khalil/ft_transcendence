import React from 'react';

type TextFieldProps = {
  label?: string;
  value?: string | number;
  onChange: (v: any) => void;
  placeholder?: string;
  type?: string;
};

export const TextField: React.FC<TextFieldProps> = ({ label, value, onChange, placeholder, type = 'text' }) => (
  <div className="mb-6">
    <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
    <input
      type={type}
      value={value as any}
      onChange={(e) => onChange((e.target as HTMLInputElement).value)}
      placeholder={placeholder}
      className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#FF8C42] focus:ring-1 focus:ring-[#FF8C42] transition-colors placeholder-gray-400"
    />
  </div>
);
