import { Check } from "lucide-react";

const steps = ["Job information", "Role details"];

export default function CreateOfferStepSection({ currentStep }: { currentStep: number }) {
  return (
    <ol aria-label="Job editor progress" className="grid grid-cols-2 divide-x divide-[var(--hp-line)] border-b border-[var(--hp-line)]">
      {steps.map((label, index) => {
        const active = currentStep === index + 1;
        const complete = currentStep > index + 1;
        return (
          <li key={label} aria-current={active ? "step" : undefined}
            className={`flex min-w-0 items-center gap-2 border-b-2 px-3 py-3 text-sm sm:gap-3 sm:px-5 ${active ? "border-global bg-[var(--hp-accent-wash)] font-bold text-[var(--hp-accent-ink)]" : "border-transparent font-medium text-[var(--hp-muted)]"}`}>
            <span className="grid size-6 shrink-0 place-items-center rounded border border-current text-xs tabular-nums">
              {complete ? <Check aria-hidden="true" className="size-3.5" /> : index + 1}
            </span>
            <span className="min-w-0 break-words">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
