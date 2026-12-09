import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Logo from "../../Components/Common/Logo";

const documents = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      ["Your account and profile", "HirePath uses account details to sign you in and distinguish candidate and company accounts. Details you add to your profile help other members understand who you are. Company profile information and published job offers are visible to people browsing companies and jobs."],
      ["Applying for a job", "When you apply, HirePath stores the offer you selected, your contact details, your résumé and the information you submit with it. The company recruiting for that offer can review your application and record its progress. You can follow that progress from your applications page."],
      ["Messages", "HirePath stores chat messages so participants can read their conversation history. It uses account identifiers to deliver new messages to the participants while they are connected."],
      ["Managing your information", "Use your profile and account settings to review and update your details. A résumé and the contact details submitted with an application are part of that application. Include only information you intend to share with the recruiting company."],
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      ["Using HirePath", "Candidates can explore opportunities, apply for jobs and communicate with recruiters. Companies can publish offers, review applications and contact candidates. Keep your account credentials private and provide accurate information about yourself or the company you represent."],
      ["Applying and recruiting", "Submit résumés and other materials you have permission to share. Companies must be authorized to advertise their roles and must describe them accurately. Use candidate contact details and résumés only to evaluate applications and communicate about recruitment."],
      ["Conduct", "Do not impersonate another person or employer, publish fraudulent offers, send spam, harass other members or attempt to access someone else’s account, applications or messages."],
      ["Hiring decisions", "The recruiting company makes interview and hiring decisions. Submitting an application through HirePath does not guarantee an interview, an offer or employment."],
    ],
  },
};

export default function LegalPage({ kind }: { kind: keyof typeof documents }) {
  const { title, sections } = documents[kind];
  return (
    <div className="min-h-screen bg-[var(--hp-canvas)]">
      <header className="border-b border-[var(--hp-line)] bg-[var(--hp-surface)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
          <Logo />
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hp-muted)] hover:text-[var(--hp-ink)]">
            <ArrowLeft size={16} aria-hidden="true" /> Back to HirePath
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-5 pb-12 pt-9 sm:px-8 lg:grid-cols-[240px_1fr] lg:gap-14 lg:pt-14">
        <aside className="min-w-0 self-start lg:sticky lg:top-6">
          <nav aria-label="Legal documents" className="flex flex-wrap gap-2 lg:flex-col">
            <Link to="/privacy-policy" aria-current={kind === "privacy" ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-semibold text-[var(--hp-muted)] hover:bg-[var(--hp-surface)] aria-[current=page]:bg-[var(--hp-accent-wash)] aria-[current=page]:text-[var(--hp-accent-ink)]">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" aria-current={kind === "terms" ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-semibold text-[var(--hp-muted)] hover:bg-[var(--hp-surface)] aria-[current=page]:bg-[var(--hp-accent-wash)] aria-[current=page]:text-[var(--hp-accent-ink)]">
              Terms of Service
            </Link>
          </nav>
          <nav aria-label="On this page" className="mt-5 hidden border-t border-[var(--hp-line)] pt-3 lg:block">
            {sections.map(([heading], index) => (
              <a key={heading} href={`#section-${index + 1}`} className="flex min-h-10 items-center rounded-md px-3 text-sm text-[var(--hp-muted)] hover:text-[var(--hp-ink)] hover:underline">
                {heading}
              </a>
            ))}
          </nav>
        </aside>
        <article className="hp-panel max-w-3xl p-5 sm:p-10">
          <h1 className="hp-heading mb-6 border-b border-[var(--hp-line)] pb-5 text-4xl sm:text-5xl">{title}</h1>
          <div className="grid gap-7">
            {sections.map(([heading, text], index) => (
              <section key={heading} id={`section-${index + 1}`} className="scroll-mt-5">
                <h2 className="mb-2 text-lg font-bold">{heading}</h2>
                <p className="max-w-prose text-base leading-7 text-[var(--hp-muted)]">{text}</p>
              </section>
            ))}
          </div>
        </article>
      </main>
    </div>
  );
}
