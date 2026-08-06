import React from 'react';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { TextField } from '../../components/ui/TextField';

type SocialLinksTabProps = {
  data: any;
  onChange: (field: string, value: any) => void;
  onSave: () => void;
  saving?: boolean;
};

export const SocialLinksTab: React.FC<SocialLinksTabProps> = ({ data, onChange, onSave, saving }) => {
  const socialPlatforms = [
    { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/company/', index: 0 },
    { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/company/', index: 1 },
    { key: 'facebook', label: 'Facebook', placeholder: 'https://web.facebook.com/company/', index: 2 },
    { key: 'linkedin', label: 'LinkedIn', placeholder: 'Enter your LinkedIn address', index: 3 },
    { key: 'youtube', label: 'Youtube', placeholder: 'Enter your youtube address', index: 4 },
  ];
  const links = data?.socialLinks || ['', '', '', '', ''];
  const updateLink = (index: number, value: string) => { const newLinks = [...links]; newLinks[index] = value; onChange('socialLinks', newLinks); };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
        <SectionHeader title="Basic Information" subtitle="Add elsewhere links to your company profile. You can add only username without full https links." />
        <div className="flex-1 w-full space-y-6">
          {socialPlatforms.map((platform) => (
            <TextField key={platform.key} label={platform.label} value={links[platform.index] || ''} onChange={(v) => updateLink(platform.index, v)} placeholder={platform.placeholder} />
          ))}
        </div>
      </div>
      <div className="flex justify-end pt-4 border-t border-gray-200">
        <button onClick={onSave} disabled={saving} className="w-full sm:w-auto bg-[#FF8C42] hover:bg-[#e67d3a] disabled:opacity-60 text-white px-8 py-3 rounded-lg text-sm font-semibold transition-colors min-w-[160px]">{saving ? 'Saving...' : 'Save Changes'}</button>
      </div>
    </div>
  );
};
