// @ts-nocheck
import { SOCIAL_PLATFORMS } from '../constants';
import { SectionHeader, TextField } from '../../Shared_components/shared-components';

export const SocialLinksTab = ({ data, onChange, onSave, onLogout, saving, hideSaveButton = false, errors = {} }) => {
  const links = (data?.socialLinks && data.socialLinks.length === 5) ? data.socialLinks : ['', '', '', '', ''];

  const updateLink = (index, value) => {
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
              onChange={(v) => updateLink(platform.index, v)}
              placeholder={platform.placeholder}
              error={!links[platform.index]?.trim() && errors.socialLinks ? errors.socialLinks : undefined}
            />
          ))}
        </div>
      </div>
      {!hideSaveButton && (
        <div className="flex justify-end gap-4 pt-4 pb-8 border-t border-gray-200">
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-sm font-semibold transition-colors min-w-[160px] cursor-pointer shadow-sm"
            >
              Logout
            </button>
          )}
          <button
            onClick={onSave}
            disabled={saving}
            className="w-full sm:w-auto bg-[#FF8C42] hover:bg-[#e67d3a] disabled:opacity-60 text-white px-8 py-3 text-sm font-semibold transition-colors min-w-[160px] cursor-pointer shadow-sm"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}
    </div>
  );
};