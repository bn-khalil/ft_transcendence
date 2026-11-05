import {useEffect, useState } from "react";
import ListOffersSection from "../../Sections/OfferSections/ListOffersSection";
import SearchOfferSection from "../../Sections/OfferSections/SearchOfferSection";
import type { Offer, searchQueries } from "../../Services/Types";
import ApplaySection from "../../Sections/OfferSections/ApplaySection";
import useUserStore from "../AuthPages/userStore";

export interface searchOfferPageProps {
    className?: string,
    exetantions?: boolean
}

function SearchOfferPage({className, exetantions = false}:searchOfferPageProps) {

    const user = useUserStore(state=> state.user)

    const [open, setOpen] = useState(false);
    const [offer, setOffer] = useState<Offer>();

	const [search, setSearch] = useState<searchQueries>({
            page: 0,
    });

    console.log(user)

    useEffect(()=> {
        const checkLocation = async (cityName: string) => {
            try {
                const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&city=${encodeURIComponent(cityName)}`
                );
                const results = await res.json();
                setSearch({...search, userLon: results[0].lon, userLat: results[0].lat})
            } catch (error) {}
        };
        checkLocation(user.location);
    },[])

    const handleSearchChange = (newQueries: searchQueries) => {
        setSearch((prev) => ({
            page: 0,
            ...prev,
            ...newQueries,
        }));
    };

    return (
        <div className="relative overflow-hidden">
            <div className={`relative w-[95%] max-md:w-[95%] xl:w-[73%] 2xl:w-[55%] ${className} mx-auto`}>
                <SearchOfferSection search={search} onSearch={handleSearchChange}/>
                <hr className=" text-gray-200 my-10" />
                <ListOffersSection setOffer={setOffer} search={search} onSearch={handleSearchChange} onOpen={()=>setOpen(true)}/>
                <ApplaySection offer={offer} close={open} onClose={()=>setOpen(false)} />
            </div>
        </div>
    );
}

export default SearchOfferPage;