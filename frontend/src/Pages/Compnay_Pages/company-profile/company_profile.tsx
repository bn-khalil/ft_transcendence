import { useEffect, useState } from 'react';
import { useParams, useNavigate, Navigate, useOutletContext } from 'react-router-dom';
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

  useEffect(() => {
    if (!id) return;
    fetch(`${API_BASE}/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setCompany)
      .finally(() => setLoading(false));
  }, [id]);

  const formatUrl = (u?: string) => u ? (u.startsWith('http') ? u : `https://${u}`) : '';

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
          <button onClick={() => navigate(-1)} className="px-5 py-2.5 bg-[#FF8C42] text-white font-bold">Go Back</button>
        </div>
      </div>
    );
  }

  const photos = company.photoUrls || [];
  const email = company.email || company.contactEmail;
  const socials = [
    { u: company.instagramUrl || company.socialLinks?.[0], Icon: FaInstagram },
    { u: company.twitterUrl   || company.socialLinks?.[1], Icon: FaTwitter },
    { u: company.facebookUrl  || company.socialLinks?.[2], Icon: FaFacebookF },
    { u: company.linkedinUrl  || company.socialLinks?.[3], Icon: FaLinkedinIn },
    { u: company.youtubeUrl   || company.socialLinks?.[4], Icon: FaYoutube },
  ];

  return (
<<<<<<< HEAD
    <div className="">
      <div className=" mx-auto px-7 pt-7">
=======
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-5xl px-6 pt-12">
>>>>>>> c952cb13f49ebc0e1e8a1aa93d908919761dc0cf
        
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex gap-6">
            <div className="w-28 h-28 bg-[#E8F3F1] border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              {company.logoUrl ? <img src={company.logoUrl} className="w-full h-full object-cover" /> : <div className="w-16 h-16 bg-[#2D2D2D]" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }} />}
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="text-3xl font-bold text-[#1a1a2e]">{company.name || 'Company Name'}</h1>
              {company.url && <a href={formatUrl(company.url)} target="_blank" className="text-[#FF8C42] font-semibold text-sm hover:underline mt-1">{company.url.replace(/^https?:\/\//, '')}</a>}
              <div className="flex gap-8 mt-5">
                {[
                  { icon: <Flame size={16} />, label: 'Founded', val: company.foundedDate ? new Date(company.foundedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '-' },
                  { icon: <Users size={16} />, label: 'Employees', val: company.employees || '-' }
                ].map((stat, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 border border-blue-100 flex items-center justify-center text-blue-400 bg-white">{stat.icon}</div>
                    <div><p className="text-xs text-gray-500">{stat.label}</p><p className="text-sm font-bold text-[#1a1a2e]">{stat.val}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button onClick={() => navigate('/company/settings')} className="border border-[#FF8C42] text-[#FF8C42] px-4 py-2 flex items-center gap-2 text-sm font-bold hover:bg-orange-50"><Settings size={16} /> Profile Settings</button>
        </div>

        <hr className="border-gray-200 my-10" />

        {/* Profile */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-4">Company Profile</h2>
          <p className="text-gray-600 text-sm whitespace-pre-wrap">{company.description || 'No description yet.'}</p>
        </section>

        <hr className="border-gray-200 my-10" />

        {/* Contact */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-4">Contact</h2>
          <div className="flex flex-wrap gap-4">
            {socials.map((s, i) => s.u && (
              <a key={i} href={formatUrl(s.u)} target="_blank" className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50">
                <s.Icon size={16} /> {s.u.replace(/^https?:\/\//, '')}
              </a>
            ))}
            {email && <a href={`mailto:${email}`} className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50"><Mail size={16} /> {email}</a>}
            {!socials.some(s => s.u) && !email && <p className="text-sm text-gray-500">No contact information available.</p>}
          </div>
        </section>

        <hr className="border-gray-200 my-10" />

        {/* Gallery */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-6">Working at {company.name || 'Company'}</h2>
          {photos.some(p => p?.trim()) ? (
            <div className="grid grid-cols-2 gap-4 h-[450px]">
              <div className="h-full bg-gray-100">{photos[0] && <img src={photos[0]} className="w-full h-full object-cover" />}</div>
              <div className="flex flex-col gap-4 h-full">
                <div className="h-[calc(50%-0.5rem)] bg-gray-100">{photos[1] && <img src={photos[1]} className="w-full h-full object-cover" />}</div>
                <div className="h-[calc(50%-0.5rem)] bg-gray-100">{photos[2] && <img src={photos[2]} className="w-full h-full object-cover" />}</div>
              </div>
            </div>
          ) : <div className="w-full h-40 bg-gray-50 border border-gray-200 flex items-center justify-center text-sm text-gray-400">No workplace photos uploaded yet.</div>}
        </section>

      </div>
    </div>
  );
}