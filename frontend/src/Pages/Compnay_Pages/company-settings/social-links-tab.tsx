import type { FC } from 'react';
import { SOCIAL_PLATFORMS } from './constants';
import { SectionHeader, TextField } from './shared-components';
import type { SocialLinksTabProps } from './types';

export const SocialLinksTab: FC<SocialLinksTabProps> = ({ data, onChange, onSave, saving, hideSaveButton = false }) => {
  const links = (data?.socialLinks && data.socialLinks.length) ? data.socialLinks : Array(5).fill('');

  const updateLink = (index: number, value: string) => {
    const newLinks = [...links];
    newLinks[index] = value;
    onChange('socialLinks', newLinks);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
        <SectionHeader
          title="Basic Information"
          subtitle="Add elsewhere links to your company profile. You can add only username without full https links."
        />
        <div className="flex-1 w-full space-y-6">
          {SOCIAL_PLATFORMS.map((platform) => (
            <TextField
              key={platform.key}
              label={platform.label}
              value={links[platform.index] || ''}
              onChange={(v: string) => updateLink(platform.index, v)}
              placeholder={platform.placeholder}
            />
          ))}
        </div>
      </div>
      {!hideSaveButton && (
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            onClick={onSave}
            disabled={saving}
            className="w-full sm:w-auto bg-[#FF8C42] hover:bg-[#e67d3a] disabled:opacity-60 text-white px-8 py-3  text-sm font-semibold transition-colors min-w-[160px]"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}
    </div>
  );
};