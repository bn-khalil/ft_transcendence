// @ts-nocheck
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Settings, Flame, Users, Mail } from 'lucide-react';
import { FaTwitter, FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from 'react-icons/fa';
import { API_BASE } from '../company-settings/constants';

export default function CompanyProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { company: layoutCompany } = useOutletContext();
  const [company, setCompany] = useState(!id ? layoutCompany : null);

  useEffect(() => {
    if (id) fetch(`${API_BASE}/${id}`).then((res) => res.json()).then((data) => setCompany(data));
  }, [id]);

  useEffect(() => {
    if (!id) setCompany(layoutCompany);
  }, [id, layoutCompany]);

  const socials = [
    { u: company?.socialLinks?.[0], Icon: FaInstagram },
    { u: company?.socialLinks?.[1], Icon: FaTwitter },
    { u: company?.socialLinks?.[2], Icon: FaFacebookF },
    { u: company?.socialLinks?.[3], Icon: FaLinkedinIn },
    { u: company?.socialLinks?.[4], Icon: FaYoutube },
  ];

  return (
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-5xl px-4 sm:px-6 pt-8 md:pt-12">
        
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full">
            <div className="w-24 h-24 sm:w-28 sm:h-28 bg-[#E8F3F1] border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              {company?.logoUrl && <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />}
            </div>
            <div className="flex flex-col justify-center w-full">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e]">{company?.name}</h1>
              {company?.url && (
                <a href={company.url.startsWith('http') ? company.url : `https://${company.url}`} target="_blank" rel="noreferrer" className="text-[#FF8C42] font-semibold text-sm hover:underline mt-1 break-all">
                  {company.url.replace(/^https?:\/\//, '')}
                </a>
              )}
              <div className="flex flex-wrap gap-4 sm:gap-8 mt-4 sm:mt-5">
                {company?.foundedDate && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 border border-blue-100 flex items-center justify-center text-blue-400 bg-white shrink-0"><Flame size={16} /></div>
                    <div>
                      <p className="text-xs text-gray-500">Founded</p>
                      <p className="text-sm font-bold text-[#1a1a2e]">{new Date(company.foundedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>
                )}
                {company?.employees && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 border border-blue-100 flex items-center justify-center text-blue-400 bg-white shrink-0"><Users size={16} /></div>
                    <div>
                      <p className="text-xs text-gray-500">Employees</p>
                      <p className="text-sm font-bold text-[#1a1a2e]">{company.employees}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <button onClick={() => navigate('/company/settings')} className="w-full md:w-auto justify-center border border-[#FF8C42] text-[#FF8C42] px-4 py-2 flex items-center gap-2 text-sm font-bold hover:bg-orange-50 shrink-0">
            <Settings size={16} /> Profile Settings
          </button>
        </div>

        <hr className="border-gray-200 my-8 md:my-10" />

        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-4">Company Profile</h2>
          <p className="text-gray-600 text-sm whitespace-pre-wrap">{company?.description}</p>
        </section>

        <hr className="border-gray-200 my-8 md:my-10" />

        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-4">Contact</h2>
          <div className="flex flex-wrap gap-4">
            {socials.map((s, i) => s.u && (
              <a key={i} href={s.u.startsWith('http') ? s.u : `https://${s.u}`} target="_blank" rel="noreferrer" className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50 break-all w-full sm:w-auto">
                <s.Icon size={16} className="shrink-0" /> {s.u.replace(/^https?:\/\//, '')}
              </a>
            ))}
            {(company?.email || company?.contactEmail) && (
              <a href={`mailto:${company.email || company.contactEmail}`} className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50 break-all w-full sm:w-auto">
                <Mail size={16} className="shrink-0" /> {company.email || company.contactEmail}
              </a>
            )}
          </div>
        </section>

        <hr className="border-gray-200 my-8 md:my-10" />

        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-6">Working at {company?.name}</h2>
          <div className="flex flex-col md:grid md:grid-cols-2 gap-4 md:h-[320px]">
            <div className="h-56 md:h-full bg-gray-100 overflow-hidden">
              {company?.photoUrls?.[0] && <img src={company.photoUrls[0]} alt="Workplace photo 1" className="w-full h-full object-cover" />}
            </div>
            <div className="flex flex-col gap-4 h-[320px] md:h-full">
              <div className="flex-1 bg-gray-100 overflow-hidden">
                {company?.photoUrls?.[1] && <img src={company.photoUrls[1]} alt="Workplace photo 2" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 bg-gray-100 overflow-hidden">
                {company?.photoUrls?.[2] && <img src={company.photoUrls[2]} alt="Workplace photo 3" className="w-full h-full object-cover" />}
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
