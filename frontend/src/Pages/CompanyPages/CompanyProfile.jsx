import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, Settings, Users } from 'lucide-react';
import { FaTwitter, FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from 'react-icons/fa';
import CompanyFollowButton from './CompanyFollowButton';
import useCompanyStore from '../AuthPages/Companystore';
import '../AuthPages/account.css';

const socialProfiles = [
  ['Instagram', FaInstagram],
  ['Twitter', FaTwitter],
  ['Facebook', FaFacebookF],
  ['LinkedIn', FaLinkedinIn],
  ['YouTube', FaYoutube],
];

function webAddress(address) {
  try {
    const url = new URL(address);
    return url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function CompanyProfileView({ company, viewer }) {
  if (!company) return <p role="status" className="p-6">Loading company profile…</p>;

  const name = company.name || 'Company';
  const owner = viewer === 'owner';
  const website = webAddress(company.url);
  const photos = (company.photoUrls ?? []).map((photo) => photo?.trim()).filter(Boolean);
  const details = [
    { label: 'Industry', value: company.industry },
    { label: 'Employees', value: company.employees },
    { label: 'Founded', value: company.foundedDate },
  ].filter(({ value }) => value);
  const socials = socialProfiles.map(([label, Icon], index) => ({
    label, Icon, url: webAddress(company.socialLinks?.[index]),
  })).filter(({ url }) => url);

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-7 sm:px-8 sm:py-10">
      <header className="hp-account-identity">
        <div className="grid min-w-0 gap-5 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-8">
          <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-6">
            <div className="hp-account-identity-avatar flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-[var(--hp-accent-ink)] sm:size-24">
              {company.logoUrl ? <img src={company.logoUrl} alt="" className="size-full object-cover" /> : <Building2 size={36} aria-hidden="true" />}
            </div>
            <div className="min-w-0">
              <h1 className="hp-heading wrap-anywhere text-3xl sm:text-5xl">{name}</h1>
              {website && (
                <a href={website} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--hp-accent-ink)] outline-offset-4 hover:underline">
                  Company website <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          <div className="flex min-w-0 flex-wrap gap-2">
            {owner ? (
              <>
                <Link to="/company/followers" className="hp-secondary"><Users size={16} aria-hidden="true" /> Followers</Link>
                <Link to="/company/settings" className="hp-secondary"><Settings size={16} aria-hidden="true" /> Profile settings</Link>
              </>
            ) : viewer === "candidate" && <CompanyFollowButton key={company.id} companyId={company.id} />}
          </div>
        </div>
        {!!details.length && <dl className="flex flex-wrap gap-x-8 gap-y-3 border-t border-[var(--hp-identity-line)] px-5 py-4 sm:px-7 lg:px-8">
          {details.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-[var(--hp-muted)]">{label}</dt>
              <dd className="mt-1 wrap-anywhere text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>}
      </header>

      <div className={`grid items-start gap-6 border-y border-[var(--hp-line)] py-6 ${socials.length || owner ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-8' : ''}`}>
        <section className="min-w-0" aria-labelledby="company-about-title">
          <h2 id="company-about-title" className="hp-heading break-words text-xl sm:text-2xl">About {name}</h2>
          <p className="mt-3 max-w-prose whitespace-pre-wrap wrap-anywhere text-base leading-relaxed text-[var(--hp-muted)]">{company.description || 'No company description yet.'}</p>
        </section>

        {(!!socials.length || owner) && <section className="min-w-0 border-t border-[var(--hp-line)] pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0" aria-labelledby="company-contact-title">
          <h2 id="company-contact-title" className="hp-heading text-xl">Find us online</h2>
          {socials.length === 0 && <Link to="/company/settings?section=social" className="mt-2 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">Add social links <ArrowRight size={15} aria-hidden="true" /></Link>}
          <ul className="mt-3 divide-y divide-[var(--hp-line)]">
            {socials.map(({ url, Icon, label }) => (
              <li key={label}>
                <a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-between gap-2 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">
                  <span className="inline-flex items-center gap-2.5"><Icon size={15} aria-hidden="true" />{label}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>}
      </div>

      {(photos.length > 0 || owner) && <section aria-labelledby="company-workplace-title">
        <h2 id="company-workplace-title" className="hp-heading mb-4 break-words text-xl sm:text-2xl">Working at {name}</h2>
        {photos.length === 0 ? (
          <div className="hp-panel flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <p className="text-sm text-[var(--hp-muted)]">Give candidates a look at where your team works.</p>
            <Link to="/company/settings#company-workplace" className="hp-secondary">Add workplace photos</Link>
          </div>
        ) : (
          <div className={`grid gap-3 ${photos.length > 1 ? 'sm:grid-cols-2' : 'max-w-4xl'} ${photos.length === 3 ? 'lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]' : ''}`}>
            {photos.map((photo, index) => (
              <img
                key={index}
                src={photo}
                alt={`${name} workplace photo ${index + 1}`}
                className={`aspect-[4/3] w-full rounded-lg border border-[var(--hp-line)] object-cover ${photos.length === 3 && index === 0
                  ? 'sm:col-span-2 sm:aspect-[16/7] lg:col-span-1 lg:row-span-2 lg:aspect-auto lg:h-full'
                  : photos.length === 1 ? 'sm:aspect-[16/8]' : ''}`}
                loading="lazy"
              />
            ))}
          </div>
        )}
      </section>}
      {owner && (
        <section className="hp-panel flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5" aria-labelledby="company-profile-hiring">
          <div>
            <h2 id="company-profile-hiring" className="text-lg font-bold">Hiring workspace</h2>
            <p className="mt-1 text-sm text-[var(--hp-muted)]">Manage the openings connected to this company.</p>
          </div>
          <Link to="/company/offers" className="hp-secondary"><BriefcaseBusiness size={16} aria-hidden="true" /> Manage job posts</Link>
        </section>
      )}
    </div>
  );
}

export default function CompanyProfile() {
  const company = useCompanyStore((state) => state.company);
  return <CompanyProfileView company={company} viewer="owner" />;
}
