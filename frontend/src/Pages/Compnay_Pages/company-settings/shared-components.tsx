import { Icon } from './icons';

export const SectionHeader = ({ title, subtitle }: any) => (
  <div className="w-full lg:w-64 shrink-0 mb-4 lg:mb-0">
    <h3 className="text-base font-bold text-gray-800 mb-1">{title}</h3>
    <p className="text-sm text-gray-500 leading-relaxed">{subtitle}</p>
  </div>
);

export const TextField = ({ label, value = '', onChange, placeholder, type = 'text' }: any) => (
  <div className="mb-6">
    {label && <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>}
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full border border-gray-300  px-4 py-3 text-sm text-gray-700 outline-none focus:outline-none focus:ring-0 placeholder-gray-400"
    />
  </div>
);

export const SelectField = ({ label, value = '', onChange, options = [] }: any) => (
  <div className="mb-6 w-full">
    {label && <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>}
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-300  px-4 py-3 text-sm text-gray-700 appearance-none bg-white outline-none focus:outline-none focus:ring-0"
      >
        {label && <option value="">Select {label}</option>}
        {options.map((opt: any) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const text = typeof opt === 'object' ? opt.label : opt;
          return <option key={val} value={val}>{text}</option>;
        })}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
        <Icon.ChevronDown />
      </div>
    </div>
  </div>
);