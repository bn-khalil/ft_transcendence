import {useState } from "react";
import ListOffersSection from "../../Sections/OfferSections/ListOffersSection";
import SearchOfferSection from "../../Sections/OfferSections/SearchOfferSection";
import type { Offer, searchQueries } from "../../Services/Types";
import ApplaySection from "../../Sections/OfferSections/ApplaySection";

export interface searchOfferPageProps {
    className?: string,
    exetantions?: boolean
}

function SearchOfferPage({className, exetantions = false}:searchOfferPageProps) {

    const [open, setOpen] = useState(false);
    const [offer, setOffer] = useState<Offer>();

	const [search, setSearch] = useState<searchQueries>({
            page: 0
    });

    const handleSearchChange = (newQueries: searchQueries) => {
        setSearch((prev) => ({
            page: 0,
            ...prev,
            ...newQueries,
        }));
    };

    return (
        <div className="relative overflow-hidden">
                {
                    exetantions && (
                        <>
                            <div className="absolute  border-3 border-global/40 -z-40 w-150 h-150 -right-5 bottom-[-22%] max-2xl:bottom-[-60%] bg-[#fff3e8]  bottom -skew-y-30"></div>
                            <div className="absolute border-3 border-global/40 -z-50 w-150 h-150 right-0 translate-x-120 -translate-y-100 max-2xl:-translate-y-20 bottom-[-20%] bottom -skew-y-30"></div>
                        </>

                    )
                }
            <div className={`relative w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[73%] 2xl:w-[55%] ${className} mx-auto `}>
                <SearchOfferSection search={search} onSearch={handleSearchChange}/>
                <hr className=" text-gray-200 my-10" />
                <ListOffersSection setOffer={setOffer} search={search} onSearch={handleSearchChange} onOpen={()=>setOpen(true)}/>
                <ApplaySection offer={offer} close={open} onClose={()=>setOpen(false)} />
            </div>
        </div>
    );
}

export default SearchOfferPage;