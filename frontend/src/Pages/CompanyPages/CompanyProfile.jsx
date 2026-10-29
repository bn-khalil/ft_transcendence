import { useCompany } from './CompanyProvider';
import { useNavigate } from 'react-router-dom';
import { Settings, Flame, Users, Factory, MessageCircle, UserPlus } from 'lucide-react';
import { DEFAULT_LOGO, defaultWorkplacePhoto } from './SharedCompanyForm';
import { FaTwitter, FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from 'react-icons/fa';

export function  CompanyProfileView({ company, viewer }) {
  const navigate = useNavigate();

  function getPhotos() {
    const companyPhotos = [];

    for (let index = 0; index < 3; index++) {
      const photo = company.photoUrls?.[index]?.trim();
      companyPhotos.push(photo || defaultWorkplacePhoto);
    }

    return companyPhotos;
  }

  function hasUrl(social) {
    return social.url;
  }

  function openSettings() {
    navigate('/company/settings');
  }

  function openMessages() {
    navigate('/@me/chats', {
      state: {
        targetUserId: company.ownerId,
      },
    });
  }

  function renderProfileActions() {
    if (viewer === 'company') {
      return (
        <button onClick={openSettings} className="w-full md:w-auto justify-center border border-[#FF8C42] text-[#FF8C42] px-4 py-2 flex items-center gap-2 text-sm font-bold hover:bg-orange-50 shrink-0">
          <Settings size={16} /> Profile Settings
        </button>
      );
    }

    return (
      <div className="flex w-full flex-wrap gap-3 md:w-auto md:justify-end">
        <button type="button" onClick={openMessages} className="flex flex-1 items-center justify-center gap-2 border border-[#FF8C42] px-4 py-2 text-sm font-bold text-[#FF8C42] hover:bg-orange-50 md:flex-none">
          <MessageCircle size={16} /> Message
        </button>
        <button type="button" disabled title="Company follow is not connected yet" className="flex flex-1 items-center justify-center gap-2 bg-[#FF8C42] px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 md:flex-none">
          <UserPlus size={16} /> Follow
        </button>
      </div>
    );
  }

  function renderCompanyDetail(item, index) {
    return (
      <div key={index} className="flex items-center gap-3">
        <div className="w-8 h-8 border border-blue-100 flex items-center justify-center text-blue-400 bg-white shrink-0">
          {item.icon}
        </div>
        <div>
          <p className="text-xs text-gray-500">{item.label}</p>
          <p className="text-sm font-bold text-[#1a1a2e]">{item.val}</p>
        </div>
      </div>
    );
  }

  function renderSocialLink(social, index) {
    return (
      <a key={index} href={social.url} target="_blank" rel="noopener noreferrer" className="border border-[#FF8C42] text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm">
        <social.Icon size={16} /> {social.url}
      </a>
    );
  }

  function renderWorkplacePhoto(photo, index) {
    let photoDescription = `Workplace photo ${index + 2}`;

    if (photo === defaultWorkplacePhoto) {
      photoDescription = 'Default workplace illustration';
    }

    return (
      <div key={index} className="group min-h-0 min-w-0 flex-1 rounded-lg bg-gray-100 overflow-hidden">
        <img src={photo} alt={photoDescription} className="w-full h-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
      </div>
    );
  }

  const photos = getPhotos();
  const companyDetails = [
    { icon: <Flame size={19} />, label: 'Founded', val: company.foundedDate },
    { icon: <Users size={16} />, label: 'Employees', val: company.employees },
    { icon: <Factory size={16} />, label: 'Industry', val: company.industry },
  ];
  const allSocials = [
    { url: company.socialLinks?.[0], Icon: FaInstagram },
    { url: company.socialLinks?.[1], Icon: FaTwitter },
    { url: company.socialLinks?.[2], Icon: FaFacebookF },
    { url: company.socialLinks?.[3], Icon: FaLinkedinIn },
    { url: company.socialLinks?.[4], Icon: FaYoutube },
  ];
  const socials = allSocials.filter(hasUrl);

  return (
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-7xl px-4 sm:px-6 pt-8 md:pt-12">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full">
            <div className="w-24 h-24 sm:w-28 sm:h-28 bg-[#E8F3F1] border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              <img src={company.logoUrl || DEFAULT_LOGO} alt={company.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col justify-center w-full">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e]">{company.name}</h1>
              <a href={company.url} className="text-[#FF8C42] font-semibold text-sm mt-1">{company.url}</a>

              <div className="flex flex-wrap gap-4 sm:gap-8 mt-4 sm:mt-5">
                {companyDetails.map(renderCompanyDetail)}
              </div>
            </div>
          </div>
          {renderProfileActions()}
        </div>

        <hr className="border-gray-200 my-8 md:my-10" />

        {/* Profile */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-4">Company Profile</h2>
          <p className="text-gray-600 text-sm whitespace-pre-wrap">{company.description}</p>
        </section>

        <hr className="border-gray-200 my-8 md:my-10" />

        {/* Contact */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-4">Contact</h2>
          <div className="flex flex-wrap gap-4">
            {socials.length === 0 ? (
              <p className="text-sm text-gray-500">No contact set</p>
            ) : socials.map(renderSocialLink)}
          </div>
        </section>

        <hr className="border-gray-200 my-8 md:my-10" />

        {/* Gallery */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-6">Working at {company.name}</h2>
          <div className="flex w-[800px] max-w-full flex-col gap-4 md:grid md:grid-cols-2 md:h-[320px]">
            <div className="group min-w-0 h-56 w-full md:h-full rounded-lg bg-gray-100 overflow-hidden">
              <img src={photos[0]} alt={photos[0] === defaultWorkplacePhoto ? "Default workplace illustration" : "Workplace photo 1"} className="w-full h-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
            </div>
            <div className="min-w-0 flex flex-col gap-4 h-[320px] md:h-full">
              {photos.slice(1, 3).map(renderWorkplacePhoto)}
            </div>
          </div>
        </section>
      </div>

    </div>
  );
}

export default function CompanyProfile() {
  const { company } = useCompany();

  return <CompanyProfileView company={company} viewer="company" />;
}
