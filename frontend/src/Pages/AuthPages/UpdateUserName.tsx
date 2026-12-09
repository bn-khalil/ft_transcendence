import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateUserName } from "../../network/lib/auth";
import useUserStore from "./userStore";
import { AccountField, SettingsSection } from "./AccountUi";
import { accountError } from "./accountError";

const schema = z.object({
  username: z.string().trim().min(4, "Minimum 4 characters").max(20, "Max 20 characters"),
});

export default function UpdateUserName() {
  const setUserValue = useUserStore((state) => state.setUserValue);
  const username = useUserStore((state) => state.user.username);
  const [saved, setSaved] = useState(false);
  const { register, formState: { errors, isDirty, isSubmitting }, handleSubmit, setError, reset } = useForm({
    resolver: zodResolver(schema), defaultValues: { username },
  });

  async function onSubmit(data: z.infer<typeof schema>) {
    setSaved(false);
    try {
      const response = await updateUserName(data);
      setUserValue("username", response.data.username);
      reset({ username: response.data.username });
      setSaved(true);
    } catch (error) {
      setError("username", { message: accountError(error, "Couldn’t update your username.") });
    }
  }

  return (
    <SettingsSection title="Username">
      <form noValidate onSubmit={handleSubmit(onSubmit)} onChange={() => setSaved(false)} className="grid max-w-2xl items-end gap-3 min-[620px]:grid-cols-[minmax(0,1fr)_auto]">
        <AccountField {...register("username")} id="settings-username" label="Your username" autoComplete="username" error={errors.username?.message} />
        <button type="submit" disabled={isSubmitting || !isDirty} className="hp-secondary justify-self-start min-[620px]:justify-self-end">
          {isSubmitting ? "Saving…" : "Update username"}
        </button>
        {saved && <p role="status" className="text-sm text-[var(--hp-positive)] min-[620px]:col-span-2">Username updated.</p>}
      </form>
    </SettingsSection>
  );
}
