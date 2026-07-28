import {useState } from "react";
import ListOffersSection from "../../Sections/OfferSections/ListOffersSection";
import SearchOfferSection from "../../Sections/OfferSections/SearchOfferSection";
import type { searchQueries } from "../../Services/Types";

function SearchOfferPage() {
	const [search, setSearch] = useState<searchQueries>({
            userLon: -6.9063, 
            userLat: 32.881,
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
        <>
            <SearchOfferSection search={search} onSearch={handleSearchChange}/>
            <ListOffersSection search={search} onSearch={handleSearchChange}/>
        </>
    );
}

export default SearchOfferPage;