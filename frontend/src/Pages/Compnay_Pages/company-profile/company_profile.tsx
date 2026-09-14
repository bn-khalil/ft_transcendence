import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Settings, Flame, Users, Mail } from 'lucide-react';
import { FaTwitter, FaFacebookF, FaLinkedinIn } from 'react-icons/fa';
import { API_BASE } from '../company-settings/constants';

interface CompanyData {
  id?: string;
  name?: string;
  description?: string;
  logoUrl?: string;
  url?: string;
  industry?: string;
  employees?: string;
  foundedDate?: string;
  twitterUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  email?: string;
  photoUrls?: string[];
}

export default function CompanyProfile() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    fetch(id ? `${API_BASE}/${id}` : `${API_BASE}/current`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setCompany(data || {});
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch company:", err);
        setLoading(false);
      });
  }, [id]);

  const formatUrl = (url?: string) => url ? (url.startsWith('http') ? url : `https://${url}`) : '';

  if (loading) {
    return <div className="min-h-screen bg-white flex items-center justify-center font-bold text-slate-400">Loading...</div>;
  }

  if (!company || Object.keys(company).length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="border border-slate-200 p-8 text-center">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Company Not Found</h2>
          <p className="text-sm text-slate-500 mb-6">No data available or you need to complete onboarding.</p>
          <button onClick={() => navigate('/company/settings')} className="px-5 py-2.5 bg-[#FF8C42] text-white text-sm font-bold">Go to Settings</button>
        </div>
      </div>
    );
  }

  const photos = company.photoUrls || [];
  const foundedText = company.foundedDate 
    ? new Date(company.foundedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Not specified';

  return (
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-5xl mx-auto px-6 pt-12">
        
        {/* 1. Header Section */}
        <div className="flex justify-between items-start">
          <div className="flex gap-6">
            {/* Logo Container (No orange background, no rounded corners) */}
            <div className="w-28 h-28 bg-[#E8F3F1] border border-gray-100 shrink-0 flex items-center justify-center overflow-hidden">
              {company.logoUrl && !logoError ? (
                <img src={company.logoUrl} alt="Logo" className="w-full h-full object-cover" onError={() => setLogoError(true)} />
              ) : (
                <div className="w-16 h-16 bg-[#2D2D2D]" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }} />
              )}
            </div>

            <div className="flex flex-col justify-center">
              <h1 className="text-3xl font-bold text-[#1a1a2e]">{company.name || 'Company Name'}</h1>
              {company.url && (
                <a href={formatUrl(company.url)} target="_blank" rel="noreferrer" className="text-[#FF8C42] font-semibold text-sm hover:underline mt-1">
                  {company.url.replace(/^https?:\/\//, '')}
                </a>
              )}
              
              <div className="flex gap-8 mt-5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 border border-blue-100 flex items-center justify-center text-blue-400 bg-white">
                    <Flame size={16} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Founded</p>
                    <p className="text-sm font-bold text-[#1a1a2e]">{foundedText}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 border border-blue-100 flex items-center justify-center text-blue-400 bg-white">
                    <Users size={16} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Employees</p>
                    <p className="text-sm font-bold text-[#1a1a2e]">{company.employees || 'Not specified'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button onClick={() => navigate('/company/settings')} className="border border-[#FF8C42] text-[#FF8C42] px-4 py-2 flex items-center gap-2 text-sm font-bold hover:bg-orange-50 transition-colors">
            <Settings size={16} /> Profile Settings
          </button>
        </div>

        <hr className="border-gray-200 my-10" />

        {/* 2. Company Profile */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-4">Company Profile</h2>
          <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
            {company.description || 'No description provided yet.'}
          </p>
        </section>

        <hr className="border-gray-200 my-10" />

        {/* 3. Contact */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-4">Contact</h2>
          <div className="flex flex-wrap gap-4">
            {company.twitterUrl && (
              <a href={formatUrl(company.twitterUrl)} target="_blank" rel="noreferrer" className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50 transition-colors">
                <FaTwitter size={16} /> {company.twitterUrl.replace(/^https?:\/\//, '')}
              </a>
            )}
            {company.facebookUrl && (
              <a href={formatUrl(company.facebookUrl)} target="_blank" rel="noreferrer" className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50 transition-colors">
                <FaFacebookF size={16} /> {company.facebookUrl.replace(/^https?:\/\//, '')}
              </a>
            )}
            {company.linkedinUrl && (
              <a href={formatUrl(company.linkedinUrl)} target="_blank" rel="noreferrer" className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50 transition-colors">
                <FaLinkedinIn size={16} /> {company.linkedinUrl.replace(/^https?:\/\//, '')}
              </a>
            )}
            {company.email && (
              <a href={`mailto:${company.email}`} className="border border-[#FF8C42]/40 text-[#FF8C42] flex items-center gap-2 px-4 py-2 text-sm font-semibold hover:bg-orange-50 transition-colors">
                <Mail size={16} /> {company.email}
              </a>
            )}
            {!company.twitterUrl && !company.facebookUrl && !company.linkedinUrl && !company.email && (
              <p className="text-sm text-gray-500">No contact information available.</p>
            )}
          </div>
        </section>

        <hr className="border-gray-200 my-10" />

        {/* 4. Working at Nomad */}
        <section>
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-6">Working at {company.name || 'Company'}</h2>
          
          {photos && photos.length > 0 && photos.some(p => p.trim()) ? (
            <div className="grid grid-cols-2 gap-4 h-[450px]">
              {/* Left Large Image */}
              <div className="h-full bg-gray-100">
                {photos[0] && <img src={photos[0]} alt="Workspace 1" className="w-full h-full object-cover" />}
              </div>
              
              {/* Right Stacked Images */}
              <div className="flex flex-col gap-4 h-full">
                <div className="h-[calc(50%-0.5rem)] bg-gray-100">
                  {photos[1] && <img src={photos[1]} alt="Workspace 2" className="w-full h-full object-cover" />}
                </div>
                <div className="h-[calc(50%-0.5rem)] bg-gray-100">
                  {photos[2] && <img src={photos[2]} alt="Workspace 3" className="w-full h-full object-cover" />}
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full h-40 bg-gray-50 border border-gray-200 flex items-center justify-center">
              <p className="text-sm text-gray-400">No workplace photos uploaded yet.</p>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}