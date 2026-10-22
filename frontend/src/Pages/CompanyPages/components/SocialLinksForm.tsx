import { useFormContext, useWatch } from 'react-hook-form';
import { SOCIAL_PLATFORMS, type CompanyProfileValues } from '../companyForm';
import { TextField, SectionHeader } from './FormFields';

type SocialLinksFormProps = {
  hideSaveButton?: boolean;
  onLogout?: () => void;
  saving?: boolean;
};

export function SocialLinksForm({ hideSaveButton = false, onLogout, saving = false }: SocialLinksFormProps) {
  const {
    control,
    getValues,
    formState: { errors },
    setValue,
  } = useFormContext<CompanyProfileValues>();
  const socialLinks = useWatch({ control, name: 'socialLinks' }) ?? [];

  const updateLink = (index: number, value: string) => {
    const links = [...getValues('socialLinks')];
    links[index] = value;
    setValue('socialLinks', links, {
      shouldDirty: true,
      shouldValidate: Boolean(errors.socialLinks?.[index]),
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
            <TextField
              key={platform.key}
              label={platform.label}
              value={socialLinks[platform.index] ?? ''}
              onChange={(value) => updateLink(platform.index, value)}
              placeholder={platform.placeholder}
              error={errors.socialLinks?.[platform.index]?.message}
            />
          ))}
        </div>
      </div>

      {(!hideSaveButton || onLogout) && (
        <div className="flex flex-col gap-6 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          {!hideSaveButton && (
            <button
              type="submit"
              disabled={saving}
              className="bg-[#FF8C42] px-8 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
          {onLogout && (
            <button type="button" onClick={onLogout} className="bg-red-600 px-8 py-3 text-sm font-semibold text-white">
              Logout
            </button>
          )}
        </div>
      )}
    </div>
  );
}
