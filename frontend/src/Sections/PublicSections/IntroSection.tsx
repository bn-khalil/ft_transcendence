import { ArrowUpRight, BriefcaseBusiness, CalendarDays, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  { name: "Publish an opening", description: "Give candidates a clear picture of the role and how to apply.", icon: BriefcaseBusiness },
  { name: "Review applicants", description: "Open résumés and move candidates through your pipeline.", icon: ClipboardList },
  { name: "Schedule interviews", description: "Send meeting details from the application.", icon: CalendarDays },
];

export function IntroSection() {
  return (
    <section id="for-employers" aria-labelledby="employer-heading" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-11 sm:px-8 sm:py-16 lg:py-20">
      <div className="hp-workspace-rail grid gap-8 rounded-[1.35rem] px-5 py-7 sm:gap-10 sm:px-10 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,.85fr)] lg:items-center lg:gap-18 lg:p-14">
        <div>
          <p className="mb-3 text-sm font-semibold text-[var(--hp-rail-accent)]">For employers</p>
          <h2 id="employer-heading" className="max-w-[15ch] text-[clamp(2.35rem,5vw,4rem)] leading-none font-bold tracking-[-0.06em]">
            Run hiring from one workspace.
          </h2>
          <Link to="/accounts/register" state={{ role: "COMPANY" }} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--hp-rail-accent)] px-3.5 text-sm font-bold text-[var(--hp-workspace-rail)] transition-colors hover:bg-[var(--hp-rail-ink)] focus-visible:outline-[var(--hp-rail-accent)]">
            Create a company account <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <ol className="divide-y divide-[var(--hp-rail-line)] border-y border-[var(--hp-rail-line)]">
          {steps.map(({ name, description, icon: Icon }) => (
            <li key={name} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-4 sm:gap-4">
              <Icon size={19} className="mt-0.5 text-[var(--hp-rail-accent)]" aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="text-base font-bold">{name}</h3>
                <p className="mt-0.5 text-sm leading-6 text-[var(--hp-rail-muted)]">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
