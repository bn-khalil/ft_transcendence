import { useFormContext, useWatch } from 'react-hook-form';
import { SOCIAL_PLATFORMS, type CompanyProfileValues } from '../constants';
import { FormTextField, SectionHeader } from '../form-components';

type SocialLinksTabProps = {
  hideSaveButton?: boolean;
  onLogout?: () => void;
  saving?: boolean;
};

type FieldError = { message?: string };

export function SocialLinksTab({ hideSaveButton = false, onLogout, saving = false }: SocialLinksTabProps) {
  const {
    control,
    formState: { errors },
    setValue,
  } = useFormContext<CompanyProfileValues>();
  const socialLinks = useWatch({ control, name: 'socialLinks' }) ?? [];
  const socialLinkErrors = errors.socialLinks as unknown as FieldError[] | undefined;

  const updateLink = (index: number, value: string) => {
    const nextLinks = Array.from({ length: 5 }, (_, linkIndex) => socialLinks[linkIndex] ?? '');
    nextLinks[index] = value;
    setValue('socialLinks', nextLinks, {
      shouldDirty: true,
      shouldValidate: Boolean(socialLinkErrors?.[index]),
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-8">
        <SectionHeader
          title="Social Links"
          subtitle="Add the full HTTPS address for each of your company social profiles."
        />
        <div className="w-full flex-1 space-y-6">
          {SOCIAL_PLATFORMS.map((platform) => (
            <FormTextField
              key={platform.key}
              label={platform.label}
              value={socialLinks[platform.index] ?? ''}
              onChange={(value) => updateLink(platform.index, value)}
              placeholder={platform.placeholder}
              error={socialLinkErrors?.[platform.index]?.message}
            />
          ))}
        </div>
      </div>

      {!hideSaveButton && (
        <div className="flex justify-end gap-4 border-t border-gray-200 pb-8 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="w-full min-w-[160px] cursor-pointer bg-[#FF8C42] px-8 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#e67d3a] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}

      {onLogout && (
        <button type="button" onClick={onLogout} className="bg-red-600 px-8 py-3 text-sm font-semibold text-white">
          Logout
        </button>
      )}
    </div>
  );
}
