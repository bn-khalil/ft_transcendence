import { useEffect, useState } from "react";
import Checkbox from "../../Components/Common/Checkbox"
import FilterSection from "../../Components/Common/FilterSection"
import OfferCard from "../../Components/Common/OfferCard";
import { ListFilter, X } from "lucide-react";
import { offersList } from "../../Services/OfferServices";
import { HttpStatusCode } from "axios";
import { type ListOfferProps, type Offer, type OfferDto, type Page, type searchQueries } from "../../Services/Types";
import OfferCardLoading from "../../Components/Loadings/OfferCardLoading";
import { HiExclamationTriangle, HiMagnifyingGlass } from "react-icons/hi2";
import { jobTypes, listCategories } from "../../constants/Filters";
import PaginationComponent from "../../Components/Common/PaginationComponent";

export const formatLabel = (str: string) => {
  if (!str) 
    return "";
  return str
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

function ListOffersSection({search, onSearch, onOpen, setOffer}: ListOfferProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [offers, setOffers] = useState<OfferDto[] | undefined>();
    const [page, setPage] = useState<Page>();
	  const [categories, setCategories] = useState<String[]>([]);
    const [jobtypes, setJobTypes] = useState<String[]>([]);

	// should add filter with user interestes

    const fetchOfferPage = async (search: searchQueries )=>{
      try {
        const response = await offersList(search);
        if (response && response.status == HttpStatusCode.Ok){
          console.log("hello")
          console.log(response.data)
          setOffers(response.data.content);
          setPage(response.data);
        }
        console.log(response)
      } catch (error: any){
        setOffers(undefined);
        // i need to set message later here
      }
    } 

    useEffect(()=>{
      fetchOfferPage(search);
      console.log("hello")
    },[search])

	const handleCategoryChange = (category: string) => {
		setCategories((prev) => {
			let updated = categories;
			if (prev.includes(category))
				updated = prev.filter((item) => item !== category) 
			else
				updated = [...prev, category]

			onSearch({ categories: updated, page: 0 });

			return updated;
		});
	};

	const handleJobTypesChange = (jobType: string) => {
		setJobTypes((prev)=> {
			let updated = jobtypes;
			if (prev.includes(jobType))
				updated = prev.filter((item) => item !== jobType);
			else
				updated = [...prev, jobType];
			onSearch({ jobTypes: updated, page: 0});
			return updated;
		})
	}

  return (
      <section className="w-full grid grid-cols-12 relative mb-10  py-5 h-320">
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
              {
                jobTypes.map((jobtype)=>(
                  <Checkbox checked={categories.includes(jobtype)} onChange={handleJobTypesChange} word={jobtype} >{formatLabel(jobtype)}</Checkbox>
                ))
              }
            </FilterSection>
            <FilterSection title="Categories">
              {
                listCategories.map((category)=>(
                  <Checkbox checked={categories.includes(category)} onChange={handleCategoryChange} word={category}>{formatLabel(category)}</Checkbox>
                ))
              }
            </FilterSection>
          </div>
          <main className="w-full col-span-10 pl-7 max-md:px-4 max-md:col-span-12 ">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-black text-lg md:text-2xl font-extrabold">All JObs</h1>
                  <span className="text-xs md:text-sm">Showing {page?.totalItems } results</span>
                </div>
                  <ListFilter className="md:hidden w-5 h-5 text-black cursor-pointer" onClick={() => setIsOpen(!isOpen)}/>
              </div>
              <div className="w-full mt-5 space-y-4">
				      {
                offers ? (
                  offers.length > 0 ? (
                    offers.map(offer => (
                        <OfferCard onClick={()=>{
                          onOpen();
                          setOffer(offer)
                        }} key={offer.id} offer={offer}/>
                    ))
                  ) : (
                        <div className="w-full py-12 border border-dashed border-gray-200 rounded-xl text-center flex flex-col items-center justify-center">
                          <div className="relative inline-flex items-center justify-center w-14 h-14 bg-orange-50 text-[#f97316] rounded-full mb-3">
                            <HiMagnifyingGlass className="w-7 h-7" />
                            <HiExclamationTriangle className="w-4 h-4 absolute -bottom-1 -right-1 text-[#f97316] bg-white rounded-full" />
                          </div>
                          <h3 className="text-base font-bold text-gray-900">No Job Offers Found</h3>
                          <p className="text-xs text-gray-500 mt-1 max-w-sm">
                            We couldn't find any jobs matching your query. Try searching with different keywords or clearing active filters.
                          </p>
                        </div>)
                              ):(
                                  <div className="w-full space-y-4">
                                    <OfferCardLoading/>
                                    <OfferCardLoading/>
                                    <OfferCardLoading/>
                                    <OfferCardLoading/>
                                    <OfferCardLoading/>
                                  </div>
                              )
              }
              </div>
              <div className="flex justify-center pt-8 max-md:text-[8px]">
				        {page && offers && offers.length > 0 && <PaginationComponent page={page} onSearch={onSearch}/>}
              </div>
          </main>
      </section>
    )
}

export default ListOffersSection