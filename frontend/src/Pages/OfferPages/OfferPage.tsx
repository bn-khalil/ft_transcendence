import DetailsOfferSection from '../../Sections/OfferSections/DetailsOfferSection';
import HeroApply from '../../Sections/OfferSections/HeroApply'
import { useNavigate, useParams } from 'react-router-dom'
import type { Application, Offer, OfferDto, searchQueries } from '../../Services/Types';
import { useEffect, useState } from 'react';
import { getOffer, offersList } from '../../Services/OfferServices';
import { HttpStatusCode } from 'axios';
import CompanySection from '../../Sections/OfferSections/CompanySection';
import SimilarJobsSection from '../../Sections/OfferSections/SimilarJobSection';
import ApplaySection from '../../Sections/OfferSections/ApplaySection';
import { getCompanyById } from '../../Services/CompanyService';
import type { CompanyData } from '../Compnay_Pages/company-settings/types';
import useDataStore from '../AuthPages/store';
import { getApply } from '../../Services/ApplicationServices';

function OfferPage() {

	const {id} = useParams();
    const state = useDataStore(state=> state);

	const [offer, setOffer] = useState<Offer>();
    const [offers, setOffers] = useState<OfferDto[]>();
    const [company, setCompany] = useState<CompanyData>()
    const [open, setOpen] = useState(false);
    const [isApplyed, setIsApplyed] = useState<boolean>(false);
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

    const fetchCompany = async () => {
        try {
            if (!offer)
                return ;
            const response = await getCompanyById(offer.companyId);

            if (response && response.status == HttpStatusCode.Ok){
                setCompany(response.data);
            }
        } catch (error: any) {}
    }

    const fetchApplication = async () => {
        try {
            if (!offer)
                return ;
            const response = await getApply(offer.id, state.id);

            if (response && response.status == HttpStatusCode.Ok){
                console.log(response)
                setIsApplyed(response.data.isApplyed);
            }
        } catch (error: any) {}
    }

    useEffect(()=>{
        fetchOfferData();
    },[id])

    useEffect(()=>{
        fetchSimilarOffers();
        fetchCompany();
        fetchApplication();
    },[offer])


    console.log(offer)
	return (
		<div className='relative'>
			<HeroApply onClose={()=>setOpen(true)} offer={offer} company={company} isApplyed={isApplyed}/>  
			<DetailsOfferSection offer={offer}/>
            <CompanySection offer={offer} company={company}/>
            <SimilarJobsSection similarJobs={offers}/>
            <ApplaySection offer={offer} close={open} onClose={()=>setOpen(false)} company={company} />
		</div>
	)
}

export default OfferPage