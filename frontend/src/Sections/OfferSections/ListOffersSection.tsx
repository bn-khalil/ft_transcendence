import { useEffect, useState } from "react";
import Checkbox from "../../Components/Common/Checkbox"
import FilterSection from "../../Components/Common/FilterSection"
import OfferCard from "../../Components/Common/OfferCard";
import { ListFilter, X } from "lucide-react";
import Pagination from "../../Components/Common/Pagination";
import { offersList } from "../../Services/OfferServices";
import { HttpStatusCode } from "axios";


// {
// "id": "58513170-8688-44be-ba14-016b37bc190f",
// "offerTitle": "Retail Manager",
// "offerBio": "Esse earum doloremque nam rerum. Quidem aperiam neque. Maiores tenetur ipsam.",
// "jobType": "INTERNSHIP",
// "offerCityName": "Khouribga",
// "offerEndsAt": "2026-08-02 10:23:52",
// "offerCategories": [
// "TECHNOLOGY"
// ],
// "latitude": 32.881,
// "longitude": -6.9063,
// "offerResponsibilities": null,
// "offerAdditions": [
// "Free Curry Leaves",
// "Remote friendly"
// ],
// "offerRequirements": [
// "Organisation",
// "Fast learner"
// ]
// }

function ListOffersSection() {
  const [isOpen, setIsOpen] = useState(false);
  const [offers, setOffers] = useState([]);

    useEffect(()=>{
      const call = async ()=>{
        const response = await offersList();
        if (response.status == HttpStatusCode.Ok)
          setOffers(response.data.content)
      } 
      call();
    },[])

  return (
      <section className="w-full grid grid-cols-12 relative mb-10 mt-16">
          <div className={`${!isOpen ? "max-md:hidden": "max-md:flex"} col-span-2 w-full space-y-9 max-md:absolute max-md:bg-white max-md:shadow-xl max-md:p-3 max-md:w-full max-md:right-0 max-md:top-12 max-md:z-50 flex-col`}>
          <div className="md:hidden flex items-center justify-between pb-2 border-b border-gray-100">
            <span className="font-bold text-gray-900 text-sm">Filters</span>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 text-gray-500 hover:text-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
            <FilterSection title="Type of Employment">
                <Checkbox>Full-Time</Checkbox>
                <Checkbox>Part-Time</Checkbox>
                <Checkbox>Remote</Checkbox>
                <Checkbox>Internship</Checkbox>
            </FilterSection>
            <FilterSection title="Categories">
                <Checkbox>Web</Checkbox>
                <Checkbox>Mobile</Checkbox>
                <Checkbox>Design</Checkbox>
                <Checkbox>Desktop</Checkbox>
                <Checkbox>Finance</Checkbox>
            </FilterSection>
          </div>
          <main className="w-full col-span-10 pl-7 max-md:px-4 max-md:col-span-12">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-black text-lg md:text-2xl font-extrabold">All JObs</h1>
                  <span className="text-xs md:text-sm">Showing 75 results</span>
                </div>
                  <ListFilter className="md:hidden w-5 h-5 text-black cursor-pointer" onClick={() => setIsOpen(!isOpen)}/>
              </div>
              <div className="w-full mt-5 space-y-4">
                  {
                      offers.map(offer => (
                          <OfferCard offer={offer}/>
                      ))
                  }
              </div>
              <div className="flex justify-center pt-8">
                <Pagination/>
              </div>
          </main>
      </section>
    )
}

export default ListOffersSection