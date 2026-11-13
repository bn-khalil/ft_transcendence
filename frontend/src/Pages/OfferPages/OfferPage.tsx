import DetailsOfferSection from '../../Sections/OfferSections/DetailsOfferSection';
import HeroApply from '../../Sections/OfferSections/HeroApply'
import { useNavigate, useParams } from 'react-router-dom'
import type { CompanyData, Offer, OfferDto, searchQueries } from '../../Services/Types';
import { useEffect, useState } from 'react';
import { getOffer, offersList } from '../../Services/OfferServices';
import { HttpStatusCode } from 'axios';
import CompanySection from '../../Sections/OfferSections/CompanySection';
import SimilarJobsSection from '../../Sections/OfferSections/SimilarJobSection';
import ApplaySection from '../../Sections/OfferSections/ApplaySection';
import { getCompanyById } from '../../Services/CompanyService';
import { getApply } from '../../Services/ApplicationServices';
import useUserStore from '../AuthPages/userStore';

function OfferPage() {

	const {id} = useParams();
    const user = useUserStore((state) => state.user)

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
        } catch (error) {}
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
            const response = await getApply(offer.id, user.id);

            if (response && response.status == HttpStatusCode.Ok){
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

	return (
		<div className='relative overflow-y-scroll bg-white'>
			<HeroApply onClose={()=>setOpen(true)} offer={offer} company={company} isApplyed={isApplyed}/>  
			<DetailsOfferSection offer={offer}/>
            <CompanySection offer={offer} company={company}/>
            <SimilarJobsSection similarJobs={offers} className={"md:w-[75%] xl:w-[90%] 2xl:w-[55%]"} />
            <ApplaySection offer={offer} close={open} onClose={()=>setOpen(false)} company={company} />
		</div>
	)
}

export default OfferPage