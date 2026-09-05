import {useState } from "react";
import ListOffersSection from "../../Sections/OfferSections/ListOffersSection";
import SearchOfferSection from "../../Sections/OfferSections/SearchOfferSection";
import type { Offer, searchQueries } from "../../Services/Types";
import ApplaySection from "../../Sections/OfferSections/ApplaySection";

export interface searchOfferPageProps {
    className?: string
}

function SearchOfferPage({className}:searchOfferPageProps) {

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
        
        <div className={`relative w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[65%] 2xl:w-[50%] ${className} mx-auto scroll-smooth`}>
            <div
                className="fixed -left-65 -bottom-45 -translate-x-1/2 w-[700px] h-[900px] bg-orange-200/50 rounded-full blur-3xl pointer-events-none -z-50"
            />

            <SearchOfferSection search={search} onSearch={handleSearchChange}/>
            <ListOffersSection setOffer={setOffer} search={search} onSearch={handleSearchChange} onOpen={()=>setOpen(true)}/>
            <ApplaySection offer={offer} close={open} onClose={()=>setOpen(false)} />
        </div>
    );
}

export default SearchOfferPage;