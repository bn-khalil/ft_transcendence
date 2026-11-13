
import { useNavigate } from "react-router-dom";

import {
  Settings,
  Flame,
  Users,
  Factory,
} from "lucide-react";

import {
  FaTwitter,
  FaFacebookF,
  FaLinkedinIn,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa";

import CompanyFollowButton from "./CompanyFollowButton";

import { useCompany } from "./CompanyProvider";

import {
  DEFAULT_LOGO,
  defaultWorkplacePhoto,
} from "./SharedCompanyForm";



// ======================================
// COMPANY PROFILE VIEW
// ======================================

export function CompanyProfileView({ company, viewer }) {
  const navigate = useNavigate();

  function openSettings() {
    navigate("/company/settings");
  }

  // ======================================
  // LOADING COMPANY
  // ======================================

  if (!company) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading company profile...
      </div>
    );
  }

  // ======================================
  // COMPANY DATA
  // ======================================

  const photos = Array.from({ length: 3 }, (_, index) => {
    const photo = company.photoUrls?.[index]?.trim();
    return photo || defaultWorkplacePhoto;
  });

  const companyDetails = [
    {
      icon: <Flame size={19} />,
      label: "Founded",
      val: company.foundedDate,
    },
    {
      icon: <Users size={16} />,
      label: "Employees",
      val: company.employees,
    },
    {
      icon: <Factory size={16} />,
      label: "Industry",
      val: company.industry,
    },
  ];

  const socials = [
    { url: company.socialLinks?.[0], Icon: FaInstagram },
    { url: company.socialLinks?.[1], Icon: FaTwitter },
    { url: company.socialLinks?.[2], Icon: FaFacebookF },
    { url: company.socialLinks?.[3], Icon: FaLinkedinIn },
    { url: company.socialLinks?.[4], Icon: FaYoutube },
  ].filter((social) => Boolean(social.url));

  // ======================================
  // PROFILE ACTIONS
  // ======================================

  function renderProfileActions() {
    if (viewer === "company") {
      return (
        <button
          type="button"
          onClick={openSettings}
          className="flex w-full items-center justify-center gap-2 border border-[#FF8C42] px-4 py-2 text-sm font-bold text-[#FF8C42] hover:bg-orange-50 md:w-auto"
        >
          <Settings size={16} />
          Profile Settings
        </button>
      );
    }

    return <CompanyFollowButton key={company.id} companyId={company.id} />;
  }

  // ======================================
  // COMPANY DETAIL
  // ======================================

  function renderCompanyDetail(item, index) {
    return (
      <div key={index} className="flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-blue-100 bg-white text-blue-400">
          {item.icon}
        </div>

        <div>
          <p className="text-xs text-gray-500">
            {item.label}
          </p>

          <p className="text-sm font-bold text-[#1a1a2e]">
            {item.val || "Not specified"}
          </p>
        </div>
      </div>
    );
  }

  // ======================================
  // SOCIAL LINK
  // ======================================

  function renderSocialLink(social, index) {
    const Icon = social.Icon;

    return (
      <a
        key={index}
        href={social.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 border border-[#FF8C42] px-4 py-2 text-sm text-[#FF8C42]"
      >
        <Icon size={16} />

        <span className="max-w-[220px] truncate">
          {social.url}
        </span>
      </a>
    );
  }

  // ======================================
  // WORKPLACE PHOTO
  // ======================================

  function renderWorkplacePhoto(photo, index) {
    const description =
      photo === defaultWorkplacePhoto
        ? "Default workplace illustration"
        : `Workplace photo ${index + 2}`;

    return (
      <div
        key={index}
        className="group min-h-0 min-w-0 flex-1 overflow-hidden rounded-lg bg-gray-100"
      >
        <img
          src={photo}
          alt={description}
          className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
        />
      </div>
    );
  }
  // MAIN RENDER
  // ======================================

  return (
    <div className="min-h-screen bg-white pb-16">
      <div className="max-w-7xl px-4 pt-8 sm:px-6 md:pt-12">

        {/* ================= HEADER ================= */}

        <div className="flex flex-col items-start justify-between gap-6 md:flex-row">
          <div className="flex w-full flex-col gap-4 sm:flex-row sm:gap-6">

            {/* Company logo */}

            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden border border-gray-100 bg-[#E8F3F1] sm:h-28 sm:w-28">
              <img
                src={company.logoUrl || DEFAULT_LOGO}
                alt={company.name || "Company logo"}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Company information */}

            <div className="flex w-full flex-col justify-center">
              <h1 className="text-2xl font-bold text-[#1a1a2e] sm:text-3xl">
                {company.name || "Company"}
              </h1>

              {company.url && (
                <a
                  href={company.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 text-sm font-semibold text-[#FF8C42]"
                >
                  {company.url}
                </a>
              )}

              <div className="mt-4 flex flex-wrap gap-4 sm:mt-5 sm:gap-8">
                {companyDetails.map(renderCompanyDetail)}
              </div>
            </div>
          </div>

          {renderProfileActions()}
        </div>

        <hr className="my-8 border-gray-200 md:my-10" />

        {/* ================= PROFILE ================= */}

        <section>
          <h2 className="mb-4 text-xl font-bold text-[#1a1a2e]">
            Company Profile
          </h2>

          <p className="whitespace-pre-wrap text-sm text-gray-600">
            {company.description || "No company description yet."}
          </p>
        </section>

        <hr className="my-8 border-gray-200 md:my-10" />

        {/* ================= CONTACT ================= */}

        <section>
          <h2 className="mb-4 text-xl font-bold text-[#1a1a2e]">
            Contact
          </h2>

          <div className="flex flex-wrap gap-4">
            {socials.length === 0 ? (
              <p className="text-sm text-gray-500">
                No contact set
              </p>
            ) : (
              socials.map(renderSocialLink)
            )}
          </div>
        </section>

        <hr className="my-8 border-gray-200 md:my-10" />

        {/* ================= GALLERY ================= */}

        <section className="mb-38">
          <h2 className="mb-6 text-xl font-bold text-[#1a1a2e]">
            Working at {company.name}
          </h2>

          <div className="flex w-[800px] max-w-full flex-col gap-4 md:grid md:h-[320px] md:grid-cols-2">

            {/* Main photo */}

            <div className="group h-56 w-full min-w-0 overflow-hidden rounded-lg bg-gray-100 md:h-full">
              <img
                src={photos[0]}
                alt={
                  photos[0] === defaultWorkplacePhoto
                    ? "Default workplace illustration"
                    : "Workplace photo 1"
                }
                className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
              />
            </div>

            {/* Other photos */}

            <div className="flex h-[320px] min-w-0 flex-col gap-4 md:h-full">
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

  return (
    <CompanyProfileView
      company={company}
      viewer="company"
    />
  );
}
