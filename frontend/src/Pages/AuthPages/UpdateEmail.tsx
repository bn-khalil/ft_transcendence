import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateUserEmail } from "../../network/lib/auth";
import useUserStore from "./userStore";
import { AccountField, SettingsSection } from "./AccountUi";
import { accountError } from "./accountError";

const schema = z.object({
  email: z.string().trim().email("Invalid email").min(6, "Minimum 6 characters").max(30, "Max 30 characters"),
});

export default function UpdateEmail() {
  const setUserValue = useUserStore((state) => state.setUserValue);
  const email = useUserStore((state) => state.user.email);
  const [saved, setSaved] = useState(false);
  const { register, formState: { errors, isDirty, isSubmitting }, handleSubmit, setError, reset } = useForm({
    resolver: zodResolver(schema), defaultValues: { email },
  });

  async function onSubmit(data: z.infer<typeof schema>) {
    setSaved(false);
    try {
      const response = await updateUserEmail(data);
      setUserValue("email", response.data.email);
      reset({ email: response.data.email });
      setSaved(true);
    } catch (error) {
      setError("email", { message: accountError(error, "Couldn’t update your email address.") });
    }
  }

  return (
    <SettingsSection title="Email address">
      <form noValidate onSubmit={handleSubmit(onSubmit)} onChange={() => setSaved(false)} className="grid max-w-2xl items-end gap-3 min-[620px]:grid-cols-[minmax(0,1fr)_auto]">
        <AccountField {...register("email")} id="settings-email" label="Your email address" autoComplete="email" type="email" error={errors.email?.message} />
        <button type="submit" disabled={isSubmitting || !isDirty} className="hp-secondary justify-self-start min-[620px]:justify-self-end">
          {isSubmitting ? "Saving…" : "Update email"}
        </button>
        {saved && <p role="status" className="text-sm text-[var(--hp-positive)] min-[620px]:col-span-2">Email address updated.</p>}
      </form>
    </SettingsSection>
  );
}
