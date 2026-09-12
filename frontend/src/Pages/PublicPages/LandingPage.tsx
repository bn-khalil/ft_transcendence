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
        <div className="relative h-full tracking-wider w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[65%] 2xl:w-[55%] mx-auto text-gray-300 text-sans flex gap-6 flex-col justify-center ">
          <div className="mb-5">
            <h1 className="text-5xl md:text-6xl xl:text-7xl 2xl:text-8xl font-bold mb-4 tracking-wider">Discover <br/> more that <br/> </h1>
             <span className="inline-block text-global text-5xl md:text-6xl xl:text-7xl 2xl:text-8xl font-extrabold tracking-wider">
              1000+ Jobs 
              <svg viewBox="10 0 700 40" xmlns="http://www.w3.org/2000/svg" className="w-full h-4">
                <path 
                    d="M 5 25 C 100 10, 250 35, 590 12 C 598 11, 600 18, 592 21 C 480 38, 200 45, 8 32 C -1 30, -1 26, 5 25 Z" 
                    fill="#f97316" 
                />
              </svg>
             </span>
             <p className="text-base md:text-xl xl:text-2xl mt-6 max-md:mt-11 2xl:mt-15 text-gray-300 tracking-wider">Grate platform for the job seeker that searching for new career <br/> heights and passionate about startups.</p>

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

        <div className="max-xl:hidden absolute w-1/2 h-full right-0 -z-50 overflow-hidden ">
          <img src={user1} className="w-full h-full object-cover" alt=""/>
          <div className="w-full h-90 -skew-y-20 bg-black/70 absolute -bottom-70"></div>
          <div className="w-full h-full opacity-70 bg-gradient-to-l from-black absolute top-0 right-0"></div>
        </div>


        </div>

      </LandingPageEffect>

        <div className="h-f w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[65%] 2xl:w-[55%] mx-auto text-sans my-10 xl:my-20">
          <Sponsors/>
          <CategorySection/>
        </div>

        <IntroSection/>

        <PublicOfferSection/>
    </div>
  );
};

export default LandingPage;