// @ts-nocheck
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Settings, Flame, Users, Mail, Factory } from 'lucide-react';
import { FaTwitter, FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from 'react-icons/fa';

export default function CompanyProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { company: layoutCompany } = useOutletContext() || {};
  const [company, setCompany] = useState(layoutCompany || {});

  useEffect(() => {
    if (layoutCompany) setCompany(layoutCompany);
  }, [layoutCompany]);

  const photos = company.photoUrls || [];
  const email = company.email || company.contactEmail;
  const socials = [
    { u: company.socialLinks?.[0] || company.instagramUrl, Icon: FaInstagram },
    { u: company.socialLinks?.[1] || company.twitterUrl, Icon: FaTwitter },
    { u: company.socialLinks?.[2] || company.facebookUrl, Icon: FaFacebookF },
    { u: company.socialLinks?.[3] || company.linkedinUrl, Icon: FaLinkedinIn },
    { u: company.socialLinks?.[4] || company.youtubeUrl, Icon: FaYoutube },
  ].filter(s => s.u);

  return (
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-5xl px-4 sm:px-6 pt-8 md:pt-12">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full">
            <div className="w-24 h-24 sm:w-28 sm:h-28 bg-[#E8F3F1] border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col justify-center w-full">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e]">{company.name}</h1>
              <a href={company.url} className="text-[#FF8C42] font-semibold text-sm mt-1">
                {company.url}
              </a>

              <div className="flex flex-wrap gap-4 sm:gap-8 mt-4 sm:mt-5">
                {[
                  { icon: <Flame size={19} />, label: 'Founded', val: company.foundedDate },
                  { icon: <Users size={16} />, label: 'Employees', val: company.employees },
                  { icon: <Factory size={16} />, label: 'Industry', val: company.industry },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-8 h-8 border border-blue-100 flex items-center justify-center text-blue-400 bg-white shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{item.label}</p>
                      <p className="text-sm font-bold text-[#1a1a2e]">{item.val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button onClick={() => navigate('/company/settings')} className="w-full md:w-auto justify-center border border-[#FF8C42] text-[#FF8C42] px-4 py-2 flex items-center gap-2 text-sm font-bold hover:bg-orange-50 shrink-0">
            <Settings size={16} /> Profile Settings
          </button>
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
            {socials.map((s, i) => (
              <a
                key={i}
                href={s.u}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#FF8C42] text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm sm:w-auto"
              >
                <s.Icon size={16}  /> {s.u}
              </a>
            ))}
          </div>
        </section>

        <hr className="border-gray-200 my-8 md:my-10" />

        {/* Gallery */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-6">Working at {company.name}</h2>
          <div className="flex flex-col md:grid md:grid-cols-2 gap-4 md:h-[320px]">
            <div className="h-56 md:h-full bg-gray-100 overflow-hidden">
              {photos[0] && <img src={photos[0]} alt="Workplace photo 1" className="w-full h-full object-cover" />}
            </div>
            <div className="flex flex-col gap-4 h-[320px] md:h-full">
              <div className="flex-1 bg-gray-100 overflow-hidden">
                {photos[1] && <img src={photos[1]} alt="Workplace photo 2" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 bg-gray-100 overflow-hidden">
                {photos[2] && <img src={photos[2]} alt="Workplace photo 3" className="w-full h-full object-cover" />}
              </div>
            </div>
          </div>
        </section>

      </div>
    </div >
  );
}