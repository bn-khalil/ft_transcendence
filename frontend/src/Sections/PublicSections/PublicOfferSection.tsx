import { useEffect, useState } from "react";
import SimilarJobsSection from "../OfferSections/SimilarJobSection";
import { offersList } from "../../Services/OfferServices";
import { HttpStatusCode } from "axios";
import type { Offer } from "../../Services/Types";


export function PublicOfferSection() {

    const [offer, setOffer] = useState<Offer[]>([]);

    useEffect(()=>{

        const fetchOffers = async () => {
            try {
                const response = await offersList({page: 0, size: 8});
                if (response && response.data && response.status == HttpStatusCode.Ok)
                    setOffer(response.data.content);
            } catch (error: any) {}
        }
        fetchOffers();
    }, [])

    return (
        <SimilarJobsSection similarJobs={offer} effectDisplay={true} className={"md:w-[75%] xl:w-[75%] 2xl:w-[55%]"}  />
    )
}

