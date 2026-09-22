import { useEffect, useState } from "react";
import { getCompanyById } from "../../Services/CompanyService";
import { HttpStatusCode } from "axios";
import type { Offer } from "../../Services/Types";
import type { CompanyData } from "../../Pages/Compnay_Pages/company-settings/types";

export interface CompanyDto {
  id:string;
  name: string;
  description?: string;
  logoUrl?: string;
  bio?: string;
  url?: string;
  socialLinks: string[];
  photoUrls: string[];
  industry?: string;
}

const  CompanySection = ({offer}: {offer :Offer}) => {
  const [company, setCompany] = useState<CompanyDto>();

  const handleCompanyDetail = async () => {
    try {
      const response = await getCompanyById(offer.companyId);
      if (response && response.status == HttpStatusCode.Ok)
          setCompany(response.data);
    } catch (error) {
      
    }
  }
export interface CompanySection {
  offer?: Offer,
  company?: CompanyData
}

const  CompanySection = ({offer, company}: CompanySection) => {

  return (
    <section className="md:w-[75%] xl:w-[65%] 2xl:w-[55%] max-md:w-[95%] mx-auto py-15 px-4 md:px-0 border-t border-slate-200">
      <div className="mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
        
        <div className="flex-1 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 max-md:w-12 max-md:h-12 rounded-xl bg-linear-to-tr from-indigo-600 to-purple-500 flex items-center justify-center shadow-md overflow-hidden shrink-0">
              {company?.logoUrl ? (
                <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-3xl font-black">{company?.name ? company.name.charAt(0).toUpperCase() : 'C'}</span>
              )}
            </div>
            
            <div>
              <h2 className="text-2xl max-md:text-md font-bold text-slate-900 tracking-tight">{company?.name || 'Company'}</h2>
              {company?.id && (
                <a href={`/company/profile/${company.id}`} className="inline-flex items-center gap-1.5 text-orange-500 hover:text-orange-600 text-sm transition-colors pt-1">
                  <span>Read more about {company?.name}</span>
                  <span className="text-lg leading-none">→</span>
                </a>
              )}
            </div>
          </div>

          <p className=" text-sm md:text-base leading-relaxed">
            {company?.description?.charAt(0).toUpperCase()}
          </p>
        </div>

        <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-4 items-center">

          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-4 items-center">

            <div className="w-full sm:w-80 h-64 sm:h-72 overflow-hidden border border-global">
              <img 
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80" 
                alt="Team meeting" 
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex sm:flex-col gap-4 w-full sm:w-48">
              <div className="w-full h-30 sm:h-34 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?auto=format&fit=crop&w=500&q=80" 
                  alt="Office work" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-full h-30 sm:h-34 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=500&q=80" 
                  alt="Presentation" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}

export default CompanySection;