import { ChevronDown, MapPin, Search } from "lucide-react"
import Button from "../../Components/Common/Button"
import type { City, SearchOfferProps } from "../../Services/Types"
import { useState } from "react"
import { CITIES } from "../../constants/cities";

function SearchOfferSection({search, onSearch}: SearchOfferProps) {

  const [searchKey, setSearchKey] = useState(search?.searchKey || "");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City>();

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    onSearch({
      searchKey: searchKey
    })
  }

  const handleSelectCity = (selectedCity: City) => {
    if (selectedCity){
      onSearch({userLon: selectedCity.lon, userLat: selectedCity.lat})
      setIsOpen(false);
      setSelectedCity(selectedCity);
    }
  }
  

  return (
    <section className="w-full pt-30 max-lg:pt-18">
      <div className="text-center flex flex-col items-center">

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-[#18191E]">
          Find your
          <span className="inline-block text-global md:pl-2">
            dream job
            <svg viewBox="0 0 600 40" xmlns="http://www.w3.org/2000/svg" className="w-full h-4">
            <path 
                d="M 5 25 C 100 10, 250 35, 590 12 C 598 11, 600 18, 592 21 C 480 38, 200 45, 8 32 C -1 30, -1 26, 5 25 Z" 
                fill="#f97316" 
            />
            </svg>
          </span>
        </h1>

        <p className=" md:text-lg font-extralight mt-6 mb-10 max-md:mb-6">
          Find your next career at companies like HubSpot, Nike, and Dropbox
        </p>

        <div className="w-full bg-white shadow-xl shadow-gray-200 p-3 border-gray-100 flex flex-col md:flex-row md:items-center gap-4 md:gap-0">

            <div className="flex-1 flex items-center gap-3 px-4 py-2  md:border-r border-gray-200">
              <Search className="w-5 h-5 text-gray-800" />
              <input
                type="text"
                placeholder="Job title"
                onChange={(e)=>setSearchKey(e.target.value)}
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
                      onClick={() => handleSelectCity(city)}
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
          <form action="" onSubmit={handleSubmit}>
            <Button type="submit" value="Search"/>
          </form>
        </div>

        <div className="w-full text-left font-extralight max-md:px-5 mt-4 text-xs md:text-sm">
          <span className="font-medium">Popular : </span>
          <span>UI Designer, UX Researcher, Web Developer, Admin</span>
        </div>

      </div>
    </section>
  )
}

export default SearchOfferSection