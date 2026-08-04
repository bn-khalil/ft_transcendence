import DetailsOfferSection from '../../Sections/OfferSections/DetailsOfferSection';
import HeroApply from '../../Sections/OfferSections/HeroApply'
import { useParams } from 'react-router-dom'
import type { Offer } from '../../Services/Types';
import { useEffect, useState } from 'react';
import { getOffer } from '../../Services/OfferServices';
import { HttpStatusCode } from 'axios';

function OfferPage() {

	const {id} = useParams();

	const [offer, setOffer] = useState<Offer>();

    const fetchOfferData = async () =>{
        try {
            if (!id)
                return; // should display a message here for inform
            const response = await getOffer(id);
            if (response && response.status == HttpStatusCode.Ok)
                setOffer(response.data);
        } catch (error) {
            // display here
        }
    }

    useEffect(()=>{
        fetchOfferData();
    },[])

	return (
		<>
			<HeroApply offer={offer}/>
			<DetailsOfferSection offer={offer}/>
		</>
	)
}

export default OfferPage