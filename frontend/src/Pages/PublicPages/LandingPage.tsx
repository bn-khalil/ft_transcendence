import LandingPageEffect from "../../Components/Layout/LandingPageEffect";
import { ArrowLeft, ArrowRight, ChevronDown, MapPin, Search } from "lucide-react";
import { CITIES } from "../../constants/cities";
import { useState } from "react";
import type { City } from "../../Services/Types";
import Button from "../../Components/Common/Button";
import user1 from "../../assets/user1.png"
import { CategorySection } from "../../Sections/PublicSections/CategorySection";
import { IntroSection } from "../../Sections/PublicSections/IntroSection";
import { PublicOfferSection } from "../../Sections/PublicSections/PublicOfferSection";
import { Sponsors } from "../../Sections/PublicSections/Sponsors";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {

  const navigate = useNavigate()
  return (
    <div className="h-full">
      <LandingPageEffect>
        <div className="relative h-full tracking-wider w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[73%] 2xl:w-[55%] mx-auto text-gray-300 text-sans flex gap-6 flex-col justify-center mb-10">
          <div className="mb-8 font-jakarta">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-xs font-semibold text-orange-400 mb-6 transition-all hover:bg-orange-500/15">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute h-full w-full rounded-full bg-global opacity-75"></span>
                <span className="relative rounded-full h-2 w-2 bg-global"></span>
              </span>
              <span>#1 Platform for Early-Stage & Tech Careers</span>
            </div>

          <h1 className="text-5xl xl:text-6xl 2xl:text-[5.25rem] font-extrabold text-white tracking-tight">
            Shape your future at {" "}
            <span className="relative ">
              <span className="bg-linear-to-r from-orange-400 via-amber-400 to-global bg-clip-text text-transparent">
                top <br/> startups
              </span>
            </span>{" "}
            & modern <br/> teams.
          </h1>

          <p className="mt-6 sm:text-lg lg:text-xl text-neutral-400 font-normal leading-relaxed max-w-xl">
            Skip the noise. Discover verified remote and on-site engineering, design, and product roles with transparent salary ranges.
          </p>

          <div className="mt-8 flex items-center gap-6 text-xs sm:text-sm text-neutral-400 border-t border-white/50 pt-5 max-w-xl">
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

         <div className="flex flex-wrap items-center gap-4 pt-2">
        <button 
          onClick={() => navigate("/find-jobs")}
          className="px-8 py-4 bg-global hover:opacity-90 text-white font-semibold text-sm  shadow-lg shadow-orange-500/20 transition-all cursor-pointer flex items-center gap-2 group"
        >
          <span>Explore Jobs</span>
          <ArrowRight/>
        </button> 

        <button 
          onClick={() => navigate("/accounts/login")}
          className="px-6 py-4 hover:bg-white/5 text-gray-300 hover:text-white font-bold text-sm transition-all cursor-pointer"
        >
          Get Started  
        </button>
      </div>

        <div className="w-full text-left font-extralight max-md:px-5 text-xs md:text-sm">
          <span className="font-medium">Popular : </span>
          <span>UI Designer, UX Researcher, Web Developer, Admin</span>
        </div>

        <div className="max-xl:hidden absolute w-1/2 right-0 2xl:mt-40 -z-50 overflow-hidden">
            <div className="relative w-full h-full">
              <img src={user1} className="w-full" alt="" />
              
              <div className="absolute inset-0 bg-linear-to-r from-black/70 to-transparent"></div>
            </div>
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