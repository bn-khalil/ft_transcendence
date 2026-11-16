import { Link, useNavigate } from 'react-router-dom';
import { Settings, Flame, Users, Factory, UserGroup } from 'lucide-react';
import { FaTwitter, FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from 'react-icons/fa';
import CompanyFollowButton from './CompanyFollowButton';
import useCompanyStore from '../AuthPages/Companystore';
import { DEFAULT_LOGO, defaultWorkplacePhoto } from './SharedCompanyForm';

export function CompanyProfileView({ company, viewer }) {

  const navigate = useNavigate();
  
  if (!company) {
    return <div className="flex min-h-screen items-center justify-center">Loading company profile...</div>;
  }

  const photos = Array.from({ length: 3 }, (_, index) => company.photoUrls?.[index]?.trim() || defaultWorkplacePhoto);
  const details = [
    { icon: <Flame size={19} />, label: 'Founded', value: company.foundedDate },
    { icon: <Users size={16} />, label: 'Employees', value: company.employees },
    { icon: <Factory size={16} />, label: 'Industry', value: company.industry },
  ];
  const socials = [
    { url: company.socialLinks?.[0], Icon: FaInstagram },
    { url: company.socialLinks?.[1], Icon: FaTwitter },
    { url: company.socialLinks?.[2], Icon: FaFacebookF },
    { url: company.socialLinks?.[3], Icon: FaLinkedinIn },
    { url: company.socialLinks?.[4], Icon: FaYoutube },
  ].filter((social) => social.url);

  return (
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-7xl px-4 pt-8 sm:px-6 md:pt-12">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row">
          <div className="flex w-full flex-col gap-4 sm:flex-row sm:gap-6">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden border border-gray-100 bg-[#E8F3F1] sm:h-28 sm:w-28">
              <img src={company.logoUrl || DEFAULT_LOGO} alt={company.name || 'Company logo'} className="h-full w-full object-cover" />
            </div>
            <div className="flex w-full flex-col justify-center">
              <h1 className="text-2xl font-bold text-[#1a1a2e] sm:text-3xl">{company.name || 'Company'}</h1>
              {company.url && (
                <a href={company.url} target="_blank" rel="noopener noreferrer" className="mt-1 text-sm font-semibold text-[#FF8C42]">
                  {company.url}
                </a>
              )}
              <div className="mt-4 flex flex-wrap gap-4 sm:mt-5 sm:gap-8">
                {details.map(({ icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-blue-100 bg-white text-blue-400">{icon}</div>
                    <div>
                      <p className="text-xs text-gray-500">{label}</p>
                      <p className="text-sm font-bold text-[#1a1a2e]">{value || 'Not specified'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {viewer === 'company' && (
            <UserGroup className="cursor-pointer w-6 h-6 hover:text-black" onClick={()=>navigate("/company/followers")}/>
          )}
  
          {viewer === 'company' ? (
            <Link to="/company/settings" className="flex w-full items-center justify-center gap-2 border border-[#FF8C42] px-4 py-2 text-sm font-bold text-[#FF8C42] hover:bg-orange-50 md:w-auto">
              <Settings size={16} /> Profile Settings
            </Link>
          ) : (
            <CompanyFollowButton key={company.id} companyId={company.id} />
          )}
        </div>

        <hr className="my-8 border-gray-200 md:my-10" />
        <section>
          <h2 className="mb-4 text-xl font-bold text-[#1a1a2e]">Company Profile</h2>
          <p className="whitespace-pre-wrap text-sm text-gray-600">{company.description || 'No company description yet.'}</p>
        </section>

        <hr className="my-8 border-gray-200 md:my-10" />
        <section>
          <h2 className="mb-4 text-xl font-bold text-[#1a1a2e]">Contact</h2>
          <div className="flex flex-wrap gap-4">
            {socials.length === 0 && <p className="text-sm text-gray-500">No contact set</p>}
            {socials.map(({ url, Icon }, index) => (
              <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 border border-[#FF8C42] px-4 py-2 text-sm text-[#FF8C42]">
                <Icon size={16} />
                <span className="max-w-[220px] truncate">{url}</span>
              </a>
            ))}
          </div>
        </section>

        <hr className="my-8 border-gray-200 md:my-10" />
        <section className="mb-38">
          <h2 className="mb-6 text-xl font-bold text-[#1a1a2e]">Working at {company.name}</h2>
          <div className="flex w-[800px] max-w-full flex-col gap-4 md:grid md:h-[320px] md:grid-cols-2">
            <div className="group h-56 w-full min-w-0 overflow-hidden rounded-lg bg-gray-100 md:h-full">
              <img
                src={photos[0]}
                alt={photos[0] === defaultWorkplacePhoto ? 'Default workplace illustration' : 'Workplace photo 1'}
                className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
              />
            </div>
            <div className="flex h-[320px] min-w-0 flex-col gap-4 md:h-full">
              {photos.slice(1, 3).map((photo, index) => (
                <div key={index} className="group min-h-0 min-w-0 flex-1 overflow-hidden rounded-lg bg-gray-100">
                  <img
                    src={photo}
                    alt={photo === defaultWorkplacePhoto ? 'Default workplace illustration' : `Workplace photo ${index + 2}`}
                    className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function CompanyProfile() {
  const company = useCompanyStore((state) => state.company);
  return <CompanyProfileView company={company} viewer="company" />;
}
