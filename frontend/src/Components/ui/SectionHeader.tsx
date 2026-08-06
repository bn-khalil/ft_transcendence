interface SectionHeaderProps {
  title: string;
  subtitle?: string;
}

export const SectionHeader = ({ title, subtitle }: SectionHeaderProps) => (
  <div className="w-full lg:w-64 shrink-0 mb-4 lg:mb-0">
    <h3 className="text-base font-bold text-gray-800 mb-1">{title}</h3>
    <p className="text-sm text-gray-500 leading-relaxed">{subtitle}</p>
  </div>
);