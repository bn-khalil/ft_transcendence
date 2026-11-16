import { Link } from "react-router-dom";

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
    <main className="mx-auto max-w-3xl px-6 py-12 text-gray-900">
      <Link to="/" className="underline">HirePath home</Link>
      <h1 className="my-8 text-4xl font-bold">{title}</h1>
      {sections.map(([heading, text]) => (
        <section key={heading} className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">{heading}</h2>
          <p className="leading-7">{text}</p>
        </section>
      ))}
    </main>
  );
}
