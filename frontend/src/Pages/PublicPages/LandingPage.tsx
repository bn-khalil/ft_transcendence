// import KineticGrid from "@/components/ui/kinetic-grid";

import LandingPageEffect from "../../Components/Layout/LandingPageEffect";
import HeroApply from "../../Sections/OfferSections/HeroApply";
import { ChevronDown, MapPin, Search } from "lucide-react";
import { CITIES } from "../../constants/cities";
import { useState } from "react";
import type { City } from "../../Services/Types";
import Button from "../../Components/Common/Button";
import user1 from "../../assets/user1.png"
import { CategorySection } from "../../Sections/PublicSections/CategorySection";
import { IntroSection } from "../../Sections/PublicSections/IntroSection";
import { PublicOfferSection } from "../../Sections/PublicSections/PublicOfferSection";
import { Sponsors } from "../../Sections/PublicSections/Sponsors";

const LandingPage = () => {

    const [isOpen, setIsOpen] = useState(false);
    const [selectedCity, setSelectedCity] = useState<City>();
  return (
    <div className="h-full">
 <LandingPageEffect>
        <div className="relative h-full tracking-wider w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[65%] 2xl:w-[55%] mx-auto text-gray-300 text-sans flex gap-6 flex-col justify-center mb-10">
        <div className="mb-8 font-jakarta">
          {/* Status / Announcement Chip */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-xs font-semibold text-orange-400 mb-6 backdrop-blur-md transition-all hover:bg-orange-500/15">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
            <span>#1 Platform for Early-Stage & Tech Careers</span>
          </div>

          {/* Hero Heading — Increased Scale */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl 2xl:text-[5.25rem] font-extrabold text-white tracking-tight">
            Shape your future at {" "}
            <span className="relative ">
              <span className="bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500 bg-clip-text text-transparent">
                top <br/> startups
              </span>
              {/* Hand-drawn underline accent */}
              <svg
                viewBox="0 0 280 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute -bottom-2 left-0 w-full h-2.5 sm:h-3 text-orange-500/90"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 14C70 4 190 2 277 11"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            & modern <br/> teams.
          </h1>

          {/* Description */}
          <p className="mt-6 text-base sm:text-lg lg:text-xl text-neutral-400 font-normal leading-relaxed max-w-xl">
            Skip the noise. Discover verified remote and on-site engineering, design, and product roles with transparent salary ranges.
          </p>

          {/* Micro Trust Proof */}
          <div className="mt-8 flex items-center gap-6 text-xs sm:text-sm text-neutral-400 border-t border-white/5 pt-5">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-base">1,200+</span>
              <span>Live Offers</span>
            </div>
            <span className="h-3 w-px bg-neutral-800" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-base">340+</span>
              <span>Verified Startups</span>
            </div>
            <span className="h-3 w-px bg-neutral-800" />
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-medium">● Instant Apply</span>
            </div>
          </div>
        </div>



        <div className="w-[70%] max-xl:w-full bg-white xl:p-5 p-3 border-gray-100 flex flex-col md:flex-row md:items-center gap-4 md:gap-0">

            <div className="flex-1 flex items-center gap-3 px-4 py-2  md:border-r border-gray-200">
              <Search className="w-5 h-5 text-gray-800" />
              <input
                type="text"
                placeholder="Job title"
                // onChange={(e)=>setSearchKey(e.target.value)}
                className="w-full text-sm text-gray-800 placeholder-gray-400 focus:outline-none border-b border-gray-200 focus:border-gray-400 py-2 transition-colors"
              />
            </div>
            
            <div className="relative flex-1 flex items-center justify-between gap-3 px-4 py-2">
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between text-sm text-gray-800 border-b border-gray-200 focus:border-gray-400 py-2 px-1 transition-colors cursor-pointer bg-transparent text-left"
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-4 h-4 text-gray-500 shrink-0" />
                  <span className="font-medium text-gray-400 ">{selectedCity?.label || "select location"}</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
            {isOpen && (
              
              <ul className="absolute z-50 left-0 right-0 top-full mt-2 bg-white border border-gray-100 rounded-xl shadow-xl max-h-60 overflow-y-auto p-1.5 space-y-1">
                {CITIES.map((city) => {
                  const isSelected = selectedCity?.name === city.name;
                  return (
                    <li
                      key={city.name}
                      // onClick={() => handleSelectCity(city)}
                      className={`px-3 py-2 text-sm rounded-lg cursor-pointer transition-colors duration-150 flex items-center justify-between ${
                        isSelected
                          ? 'bg-global text-white font-semibold'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>{city.label}</span>
                    </li>
                  );
                })}
              </ul>
            )}
            </div>
          <form action="">
            <Button type="submit" value="Search"/>
          </form>
        </div>


        <div className="w-full text-left font-extralight max-md:px-5 text-xs md:text-sm">
          <span className="font-medium">Popular : </span>
          <span>UI Designer, UX Researcher, Web Developer, Admin</span>
        </div>

        <div className="max-xl:hidden absolute w-1/2 right-0 -z-50 overflow-hidden">
          <img src={user1} className="w-full" alt=""/>
          <div className="w-full h-100 -skew-y-20 bg-black/70 absolute -bottom-70"></div>
        </div>


        </div>
      </LandingPageEffect>

        <div className="h-f w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[73%] 2xl:w-[55%] mx-auto text-sans my-10 xl:my-20">
          <Sponsors/>
          <CategorySection/>
        </div>

        <IntroSection/>

        <PublicOfferSection/>
    </div>
  );
};

export default LandingPage;