import DetailsOfferSection from '../../Sections/OfferSections/DetailsOfferSection';
import HeroApply from '../../Sections/OfferSections/HeroApply'
import { useNavigate, useParams } from 'react-router-dom'
import type { Offer, searchQueries } from '../../Services/Types';
import { useEffect, useState } from 'react';
import { getOffer, offersList } from '../../Services/OfferServices';
import { HttpStatusCode } from 'axios';
import CompanySection from '../../Sections/OfferSections/CompanySection';
import SimilarJobsSection from '../../Sections/OfferSections/SimilarJobSection';
import ApplaySection from '../../Sections/OfferSections/ApplaySection';

function OfferPage() {

	const {id} = useParams();

	const [offer, setOffer] = useState<Offer>();
    const [offers, setOffers] = useState<Offer[]>();
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    const fetchOfferData = async () =>{
        try {
            if (!id) {
                navigate("/find-jobs");
                return;
            }
            const response = await getOffer(id);
            if (response && response.status == HttpStatusCode.Ok)
                setOffer(response.data);
        } catch (error) {
                navigate("/find-jobs");
        }
    }

    const fetchSimilarOffers = async () => {
        try {
            if (!offer)
                return ;
            const searchObject: searchQueries  = {
                page:0,
                size: 8,
                categories: offer.offerCategories,
                userLat: offer.latitude,
                userLon: offer.longitude
            }
            const response = await offersList(searchObject);
            if (response && response.status == HttpStatusCode.Ok)
                setOffers(response.data.content);
        } catch (error) {
            // display here
        }
    }

    useEffect(()=>{
        fetchOfferData();
    },[id])

    useEffect(()=>{
        fetchSimilarOffers();
    },[offer])



	return (
		<div className='relative'>
			<HeroApply onClose={()=>setOpen(true)} offer={offer} />  
			<DetailsOfferSection offer={offer}/>
            <CompanySection offer={offer}/>
            <SimilarJobsSection similarJobs={offers}/>
            <ApplaySection offer={offer} close={open} onClose={()=>setOpen(false)} />
		</div>
	)
}

export default OfferPage