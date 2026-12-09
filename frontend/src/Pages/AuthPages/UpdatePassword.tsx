import { useState } from "react";
import { useForm } from "react-hook-form";
import { updateUserPassword } from "../../network/lib/auth";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AccountField, SettingsSection } from "./AccountUi";
import { accountError } from "./accountError";

const schema = z.object({
  newPassword: z.string().trim().min(8, "Minimum 8 characters").max(20, "Max 20 characters"),
  oldPassword: z.string().trim().min(8, "Minimum 8 characters").max(20, "Max 20 characters"),
});

export default function UpdatePassword() {
  const [saved, setSaved] = useState(false);
  const { register, formState: { errors, isSubmitting }, handleSubmit, setError, reset } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(data: z.infer<typeof schema>) {
    setSaved(false);
    try {
      await updateUserPassword(data);
      reset();
      setSaved(true);
    } catch (error) {
      setError("root", { message: accountError(error, "Couldn’t change your password.") });
    }
  }

  return (
    <SettingsSection title="Password">
      <form noValidate onSubmit={handleSubmit(onSubmit)} onChange={() => setSaved(false)} className="grid max-w-2xl gap-3 lg:grid-cols-2">
        <AccountField {...register("oldPassword")} id="current-password" label="Current password" type="password" autoComplete="current-password" error={errors.oldPassword?.message} />
        <AccountField {...register("newPassword")} id="new-password" label="New password" type="password" autoComplete="new-password" error={errors.newPassword?.message} aria-describedby="new-password-hint" />
        <p id="new-password-hint" className="text-xs text-[var(--hp-muted)] lg:col-span-2">Use 8–20 characters.</p>
        {errors.root?.message && <p role="alert" className="text-sm text-[var(--hp-danger)] lg:col-span-2">{errors.root.message}</p>}
        <button type="submit" disabled={isSubmitting} className="hp-secondary justify-self-start lg:col-span-2">
          {isSubmitting ? "Saving…" : "Change password"}
        </button>
        {saved && <p role="status" className="text-sm text-[var(--hp-positive)] lg:col-span-2">Password changed.</p>}
      </form>
    </SettingsSection>
  );
}
