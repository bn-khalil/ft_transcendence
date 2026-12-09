import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import useUserStore from "../AuthPages/userStore";

const candidateQuestions = [
  { q: "How do I apply for a job?", a: "Open a listing in Find jobs and select Apply now. Review your contact details and upload a PDF résumé before submitting." },
  { q: "How can I track an application?", a: "Open My applications and select the job. You can check its stage and see interview details when the company schedules one." },
  { q: "How does location affect search?", a: "Choosing a city prioritizes nearby roles. Choose Any location to remove the distance preference, or use the Remote employment filter." },
  { q: "Where can I update my account?", a: "Use Settings to update your profile. Visit Login details to manage your username, email, or password." },
];

const companyQuestions = [
  { q: "How do I post a job?", a: "Select Post a job and complete the offer details. Candidates can find your listing once you publish it." },
  { q: "Where do I review candidates?", a: "Open Applications and select a candidate. Their application includes a résumé and contact details, along with tools to update their stage." },
  { q: "How do I schedule an interview?", a: "Open the Interview tab on an application and add the time and meeting details. After you save, update the candidate’s hiring stage if needed." },
  { q: "Where do I update our company profile?", a: "Open Settings to edit company information, including its description, logo, and photos." },
];

export default function HelpCenter() {
  const isCompany = useUserStore((state) => state.user.role) === "COMPANY";
  const questions = isCompany ? companyQuestions : candidateQuestions;
  const links = [
    { to: isCompany ? "/company/offer/create" : "/jobs", label: isCompany ? "Post a job" : "Find jobs" },
    { to: isCompany ? "/applications" : "/@me/applications", label: isCompany ? "Applications" : "My applications" },
    { to: isCompany ? "/company/settings" : "/settings", label: "Settings" },
    { to: "/privacy-policy", label: "Privacy Policy" },
    { to: "/terms-of-service", label: "Terms of Service" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-11">
      <h1 className="hp-heading border-l-[3px] border-[var(--hp-accent)] pl-4 text-3xl sm:text-4xl">Help center</h1>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="hp-panel divide-y divide-[var(--hp-line)]">
          {questions.map(({ q, a }) => (
            <details key={q} name="hirepath-help" className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-md px-4 py-3 text-sm font-semibold hover:bg-[var(--hp-canvas)] group-open:text-[var(--hp-accent-ink)] [&::-webkit-details-marker]:hidden sm:px-5 sm:text-base">
                {q}
                <ChevronDown size={17} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="max-w-prose px-4 pb-4 text-sm leading-6 text-[var(--hp-muted)] sm:px-5 sm:text-base">{a}</p>
            </details>
          ))}
        </div>
        <nav aria-label="Account and legal resources" className="hp-panel divide-y divide-[var(--hp-line)] px-3">
          <h2 className="hp-heading px-2 py-3 text-lg">Quick links</h2>
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className="flex min-h-11 items-center justify-between gap-2 rounded-md px-2 text-sm font-semibold text-[var(--hp-muted)] hover:text-[var(--hp-accent-ink)] hover:underline">
              {label}
              <ArrowUpRight size={15} aria-hidden="true" className="shrink-0" />
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
