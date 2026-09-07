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
        <div className="relative">

            <div className={`relative w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[65%] 2xl:w-[50%] ${className} mx-auto`}>

                {
                    exetantions && (
                        <>
                            <div
                                className=" fixed max-md:hidden -left-65 -bottom-80 -translate-x-1/2 w-[700px] h-[900px] bg-orange-300/50 rounded-full blur-3xl  -z-50"/>

                            <div
                                className=" fixed max-md:hidden -right-65 -top-65 translate-x-1/2 w-[700px] h-[900px] bg-orange-200/50 rounded-full blur-3xl -z-50"
                            />
                            <div className="absolute border-3 max-md:hidden -z-50 border-global/50 w-50 h-50 -right-5 top-0  -skew-y-40"></div>
                        </>

                    )
                }
        


                <SearchOfferSection search={search} onSearch={handleSearchChange}/>
                <hr className=" text-gray-200 my-10" />
                <ListOffersSection setOffer={setOffer} search={search} onSearch={handleSearchChange} onOpen={()=>setOpen(true)}/>
                <ApplaySection offer={offer} close={open} onClose={()=>setOpen(false)} />
            </div>
        </div>
    );
}

export default SearchOfferPage;