import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, MapPin, IdCard, UserRound } from "lucide-react";
import { getUserProfile, updateUser } from "../../network/lib/user";
import { consumeCandidateJobReturn } from "../../utils/jobReturn";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useUserStore from "./userStore";
import Imageupload from "./Imageupload";
import { isValidPhoneNumber } from "libphonenumber-js";
import Logo from "../../Components/Common/Logo";
import { AccountField, AccountTabs } from "./AccountUi";
import { accountError } from "./accountError";
import { candidateProfileFields, clearAccountSession } from "./accountSession";
import { BACK_URL } from "./global";

function validAge(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const today = new Date();
  const birthdayPassed = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  const age = today.getFullYear() - year - (birthdayPassed ? 0 : 1);
  return age >= 18 && age <= 60;
}

const schema = z.object({
  firstname: z.string().trim().min(4, "Use at least 4 characters").max(20, "Use 20 characters or fewer"),
  lastname: z.string().trim().min(4, "Use at least 4 characters").max(20, "Use 20 characters or fewer"),
  headline: z.string().trim().min(4, "Use at least 4 characters").max(20, "Use 20 characters or fewer"),
  location: z.string().trim().min(4, "Use at least 4 characters").max(20, "Use 20 characters or fewer"),
  gender: z.string().pipe(z.enum(["male", "female"], { error: "Select your gender" })),
  date: z.string().trim().min(1, "Date of birth is required").pipe(z.iso.date({ error: "Enter a valid date" })).refine(validAge, "Age must be between 18 and 60 years"),
  number: z.string().trim().refine((value) => isValidPhoneNumber(value), {
    message: "Enter a valid phone number with its country code.",
  }),
});

type FormValues = z.input<typeof schema>;

function formValues(user: ReturnType<typeof useUserStore.getState>["user"]): FormValues {
  return {
    firstname: user.firstname,
    lastname: user.lastname,
    headline: user.headline,
    location: user.location,
    number: user.number,
    gender: user.gender,
    date: user.date?.split("T")[0] ?? "",
  };
}

export default function FormPage({ onboarding = false }: { onboarding?: boolean }) {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const [load, setLoad] = useState<"loading" | "ready" | "error">("loading");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [uploading, setUploading] = useState(false);
  const { register, control, formState: { errors, isSubmitting, isDirty }, handleSubmit, reset, setError } = useForm<FormValues, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: formValues(user),
  });
  const [firstname, lastname, headline, location] = useWatch({ control, name: ["firstname", "lastname", "headline", "location"] });
  const [saved, setSaved] = useState(false);
  const fullName = [firstname, lastname].filter((name) => name?.trim()).join(" ");

  useEffect(() => {
    let active = true;
    void getUserProfile().then(({ data }) => {
      if (!active) return;
      if (!data?.id) throw new Error("Candidate profile is unavailable.");
      const profile = candidateProfileFields(data);
      useUserStore.setState(({ user }) => ({ user: { ...user, ...profile } }));
      reset(formValues(useUserStore.getState().user));
      setLoad("ready");
    }).catch(() => { if (active) setLoad("error"); });
    return () => { active = false; };
  }, [loadAttempt, reset]);

  async function onSubmit(data: z.output<typeof schema>) {
    setSaved(false);
    try {
      const { data: profile } = await updateUser(data);
      const fields = candidateProfileFields(profile);
      const destination = onboarding && fields.isComplete ? (consumeCandidateJobReturn() ?? "/home") : undefined;
      useUserStore.setState(({ user }) => ({ user: { ...user, ...fields } }));
      if (destination) {
        navigate(destination, { replace: true });
        return;
      }
      reset(formValues(useUserStore.getState().user));
      setSaved(true);
    } catch (error) {
      setError("root", { message: accountError(error, "Couldn’t save your profile. Please try again.") });
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9">
      {onboarding && (
        <nav aria-label="Account setup" className="mb-7 flex items-center justify-between gap-3 border-b border-[var(--hp-line)] pb-4">
          <Logo />
          <Link to="/accounts/login" replace onClick={clearAccountSession} className="hp-secondary">Sign out</Link>
        </nav>
      )}
      <header className="mb-5 sm:mb-6">
        <h1 className="hp-heading">{onboarding ? "Complete your profile" : "Account settings"}</h1>
        <p className="mt-2 text-sm text-[var(--hp-muted)]">{onboarding ? "Add your details to start using your job seeker workspace." : "Edit your profile, contact information and photo."}</p>
      </header>

      {!onboarding && <AccountTabs active="profile" />}

      {load === "loading" && (
        <div role="status" className="hp-panel mt-5 grid max-w-3xl gap-4 p-5">
          <span className="sr-only">Loading your profile</span>
          <div aria-hidden="true" className="hp-skeleton h-10 w-1/3" />
          <div aria-hidden="true" className="hp-skeleton h-20 w-full" />
          <div aria-hidden="true" className="hp-skeleton h-20 w-full" />
        </div>
      )}

      {load === "error" && (
        <div className="hp-panel mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
          <p role="alert" className="text-sm text-[var(--hp-danger)]">Couldn’t load your profile details.</p>
          <button type="button" className="hp-secondary" onClick={() => { setLoad("loading"); setLoadAttempt((attempt) => attempt + 1); }}>Try again</button>
        </div>
      )}

      {load === "ready" && (
        <div className="mt-5 grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,.44fr)]">
          <div className="hp-panel min-w-0 rounded-2xl">
            <form noValidate onSubmit={handleSubmit(onSubmit)} onChange={() => setSaved(false)}>
              <fieldset disabled={isSubmitting} aria-labelledby="profile-fields-title" className="grid min-w-0 gap-4 p-4 sm:p-6">
                <div>
                  <h2 id="profile-fields-title" className="text-lg font-bold">Profile details</h2>
                  <p className="mt-1 text-sm text-[var(--hp-muted)]">Your name, headline and location appear on your profile.</p>
                </div>
                <div className="grid min-w-0 gap-4 min-[420px]:grid-cols-2">
                  <AccountField {...register("firstname")} id="profile-firstname" label="First name" autoComplete="given-name" error={errors.firstname?.message} />
                  <AccountField {...register("lastname")} id="profile-lastname" label="Last name" autoComplete="family-name" error={errors.lastname?.message} />
                  <AccountField {...register("headline")} id="profile-headline" label="Headline" placeholder="e.g. Product Designer" error={errors.headline?.message} />
                  <AccountField {...register("location")} id="profile-location" label="Location" autoComplete="address-level2" error={errors.location?.message} />
                </div>
              </fieldset>

              <fieldset disabled={isSubmitting} aria-labelledby="profile-contact-title" className="grid min-w-0 gap-4 border-t border-[var(--hp-line)] p-4 sm:p-6">
                <h2 id="profile-contact-title" className="text-lg font-bold">Contact and personal information</h2>
                <AccountField {...register("number")} id="profile-number" label="Phone number" type="tel" autoComplete="tel" placeholder="Include the country code" error={errors.number?.message} />
                <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                  <AccountField {...register("date")} id="profile-date" label="Date of birth" type="date" autoComplete="bday" error={errors.date?.message} />
                  <div className="min-w-0">
                    <label htmlFor="profile-gender" className="mb-1.5 block text-sm font-semibold">Gender</label>
                    <select
                      {...register("gender")}
                      id="profile-gender"
                      className="hp-input w-full min-w-0"
                      aria-invalid={Boolean(errors.gender)}
                      aria-describedby={errors.gender ? "profile-gender-error" : undefined}
                    >
                      <option value="">Select your gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                    {errors.gender && <p id="profile-gender-error" role="alert" className="mt-1.5 text-sm text-[var(--hp-danger)]">{errors.gender.message}</p>}
                  </div>
                </div>
              </fieldset>

              <div className="flex flex-wrap items-center gap-3 rounded-b-2xl border-t border-[var(--hp-line)] bg-[var(--hp-canvas)] p-4 sm:p-6">
                {errors.root?.message && <p role="alert" className="basis-full text-sm text-[var(--hp-danger)]">{errors.root.message}</p>}
                <button type="submit" disabled={isSubmitting || uploading || (!onboarding && !isDirty)} className="hp-primary">
                  {isSubmitting ? "Saving…" : onboarding ? "Complete profile" : "Save profile"}
                  {onboarding && <ArrowRight size={17} aria-hidden="true" />}
                </button>
                {saved && <p role="status" className="inline-flex items-center gap-1.5 text-sm text-[var(--hp-positive)]"><Check size={17} aria-hidden="true" />Profile saved.</p>}
              </div>
            </form>
          </div>

          <aside className="hp-account-identity min-w-0 overflow-hidden">
            <div className="p-4 sm:p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--hp-ink)]">
                <IdCard size={16} className="text-[var(--hp-accent-ink)]" aria-hidden="true" /> Profile preview
              </h2>
              <div className="mt-4 flex min-w-0 items-start gap-3">
                <div className="hp-account-identity-avatar grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl text-[var(--hp-accent-ink)]">
                  {user.image ? <img src={`${BACK_URL}/public/${user.image}`} alt="" className="size-full object-cover" /> : <UserRound size={22} aria-hidden="true" />}
                </div>
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <p className="font-display text-lg font-bold leading-tight">{fullName || "Your name"}</p>
                  <p className="mt-1 text-sm text-[var(--hp-muted)]">{headline || "Your headline"}</p>
                  {location?.trim() && <p className="mt-2 flex items-start gap-1 text-xs text-[var(--hp-muted)]"><MapPin size={13} className="shrink-0" aria-hidden="true" />{location}</p>}
                </div>
              </div>
              {!onboarding && <Link to="/@me/profile" className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">View profile <ArrowRight size={15} aria-hidden="true" /></Link>}
            </div>
            <div className="border-t border-[var(--hp-identity-line)] bg-[var(--hp-surface)]">
              <Imageupload disabled={isSubmitting} onUploadingChange={setUploading} />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
