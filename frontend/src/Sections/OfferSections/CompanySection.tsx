import { useEffect, useState } from "react";
import { getCompanyById } from "../../Services/CompanyService";
import { HttpStatusCode } from "axios";
import type { CompanyData, Offer } from "../../Services/Types";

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

export interface CompanySection {
  offer?: Offer,
  company?: CompanyData
}

const  CompanySection = ({company}: CompanySection) => {
  return (
    <div className="bg-black">
      <section className="md:w-[75%]  xl:w-[73%] 2xl:w-[55%] max-md:w-[95%] mx-auto py-15 px-4 md:px-0 ">
        <div className="mx-auto flex flex-col lg:flex-row justify-between gap-8 lg:gap-12">
          
          <div className="flex-1 space-y-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-global/50 text-white font-bold flex items-center justify-center text-lg">
                      {
                          company && company.logoUrl ? (<img src={company.logoUrl} className='w-full h-full object-cover'/>) : company?.name?.charAt(0).toUpperCase() || 'C'
                      }
                </div>
                
                <a href="#" className="flex items-center gap-2 text-global hover:text-orange-600 text-sm transition-colors" >
                  Read more about {company?.name} 
                  <span className="text-lg">→</span>
                </a>
            </div>

          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full sm:w-80 h-64 sm:h-72 overflow-hidden border border-global">
              <img 
                src={company?.photoUrls[0]} 
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex sm:flex-col gap-4 w-full sm:w-48">
              <div className="w-full h-30 sm:h-34 overflow-hidden">
                <img 
                  src={company?.photoUrls[1]} 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-full h-30 sm:h-34 overflow-hidden">
                <img 
                  src={company?.photoUrls[2]} 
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