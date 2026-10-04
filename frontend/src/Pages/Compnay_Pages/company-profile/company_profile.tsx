// @ts-nocheck
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Settings, Flame, Users, Mail } from 'lucide-react';
import { FaTwitter, FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from 'react-icons/fa';
import { API_BASE } from '../company-settings/constants';

interface CompanyData {
  id?: string; name?: string; description?: string; logoUrl?: string; url?: string;
  industry?: string; employees?: string; foundedDate?: string; email?: string; contactEmail?: string;
  instagramUrl?: string; twitterUrl?: string; facebookUrl?: string; linkedinUrl?: string; youtubeUrl?: string;
  socialLinks?: string[]; photoUrls?: string[];
  isComplete?: boolean;
}

export default function CompanyProfile() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { company: layoutCompany } = useOutletContext<{ company?: CompanyData }>() || {};
  const [company, setCompany] = useState<CompanyData | null>(!id ? layoutCompany || null : null);
  const [loading, setLoading] = useState(Boolean(id));

  useEffect(function() {
    if (!id) return;

    async function loadCompany() {
      try {
        let res = await fetch(`${API_BASE}/${id}`);
        if (res.ok) {
          let data = await res.json();
          setCompany(data);
        }
      } catch (err) {
        console.error("Failed to load company:", err);
      } finally {
        setLoading(false);
      }
    }

    loadCompany();
  }, [id]);

  useEffect(function() {
    if (!id && layoutCompany) {
      setCompany(layoutCompany);
    }
  }, [id, layoutCompany]);

  function formatUrl(u?: string) {
    return u ? (u.startsWith('http') ? u : `https://${u}`) : '';
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF8C42]" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="border border-slate-200 p-8 text-center">
          <h2 className="text-xl font-bold mb-2">Company Not Found</h2>
          <button onClick={function() { navigate(-1); }} className="px-5 py-2.5 bg-[#FF8C42] text-white font-bold">Go Back</button>
        </div>
      </div>
    );
  }

  const photos = company.photoUrls || [];
  const email = company.email || company.contactEmail;
  const socials = [
    { u: company.socialLinks?.[0], Icon: FaInstagram },
    { u: company.socialLinks?.[1], Icon: FaTwitter },
    { u: company.socialLinks?.[2], Icon: FaFacebookF },
    { u: company.socialLinks?.[3], Icon: FaLinkedinIn },
    { u: company.socialLinks?.[4], Icon: FaYoutube },
  ];

  return (
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-5xl px-4 sm:px-6 pt-8 md:pt-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full">
            <div className="w-24 h-24 sm:w-28 sm:h-28 bg-[#E8F3F1] border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              {company.logoUrl ? (
                <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
              ) : null}
            </div>
            <div className="flex flex-col justify-center w-full">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e]">{company.name}</h1>
              {company.url && (
                <a href={formatUrl(company.url)} target="_blank" rel="noreferrer" className="text-[#FF8C42] font-semibold text-sm hover:underline mt-1 break-all">
                  {company.url.replace(/^https?:\/\//, '')}
                </a>
              )}
              <div className="flex flex-wrap gap-4 sm:gap-8 mt-4 sm:mt-5">
                {[
                  { icon: <Flame size={16} />, label: 'Founded', val: company.foundedDate ? new Date(company.foundedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '' },
                  { icon: <Users size={16} />, label: 'Employees', val: company.employees || '' }
                ].filter(stat => stat.val).map(function(stat, i) {
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-8 h-8 border border-blue-100 flex items-center justify-center text-blue-400 bg-white shrink-0">{stat.icon}</div>
                      <div>
                        <p className="text-xs text-gray-500">{stat.label}</p>
                        <p className="text-sm font-bold text-[#1a1a2e]">{stat.val}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <button onClick={function() { navigate('/company/settings'); }} className="w-full md:w-auto justify-center border border-[#FF8C42] text-[#FF8C42] px-4 py-2 flex items-center gap-2 text-sm font-bold hover:bg-orange-50 shrink-0">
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
            {socials.map(function(s, i) {
              if (!s.u) return null;
              return (
                <a key={i} href={formatUrl(s.u)} target="_blank" rel="noreferrer" className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50 break-all w-full sm:w-auto">
                  <s.Icon size={16} className="shrink-0" /> {s.u.replace(/^https?:\/\//, '')}
                </a>
              );
            })}
            {email && (
              <a href={`mailto:${email}`} className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50 break-all w-full sm:w-auto">
                <Mail size={16} className="shrink-0" /> {email}
              </a>
            )}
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
    </div>
  );
}