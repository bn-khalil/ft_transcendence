import { Icon } from './Icons';

type SectionHeaderProps = {
  title: string;
  subtitle: string;
};

type TextFieldProps = {
  label?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  error?: string;
};

type SelectFieldProps = {
  label?: string;
  value?: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  error?: string;
};

export const SectionHeader = ({ title, subtitle }: SectionHeaderProps) => (
  <div className="w-full lg:w-64 shrink-0 mb-4 lg:mb-0">
    <h3 className="text-base font-bold text-gray-800 mb-1">{title}</h3>
    <p className="text-sm text-gray-500 leading-relaxed">{subtitle}</p>
  </div>
);

export const TextField = ({ label, value = '', onChange, placeholder, type = 'text', error }: TextFieldProps) => (
  <div className="mb-6">
    {label && <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>}
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full border border-gray-300 px-4 py-3 text-sm text-gray-700 outline-none focus:outline-none focus:ring-0 placeholder-gray-400"
    />
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export const SelectField = ({ label, value = '', onChange, options = [], error }: SelectFieldProps) => (
  <div className="mb-6 w-full">
    {label && <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>}
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-300 px-4 py-3 text-sm text-gray-700 appearance-none bg-white outline-none focus:outline-none focus:ring-0"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
        <Icon.ChevronDown />
      </div>
    </div>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);