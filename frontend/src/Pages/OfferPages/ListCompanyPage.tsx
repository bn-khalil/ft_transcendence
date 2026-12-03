import { Plus, SearchX} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { OfferList, Page } from '../../Services/Types';
import { HttpStatusCode } from 'axios';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import { deleteOffer, getOffersByCompany } from '../../Services/OfferServices';
import { Link, useNavigate } from 'react-router-dom';
import useCompanyStore from '../AuthPages/Companystore';
import { useMessage } from '../../context/MessageContext';
import OfferCompanyLoading from '../../Components/Common/OfferCompanyLoading';
import OfferCompanyCard from '../../Components/Common/OfferCompanyCard';

function ListCompanyPage() {
    const [offers, setOffers] = useState<OfferList[]>([]);
    const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
    const [page, setPage] = useState<Page>();
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const company = useCompanyStore((state) => state.company)
    const message = useMessage();
    
    const handleDelete = async (e: React.MouseEvent, offerId: string) => {
        e.stopPropagation();

        try {
            const response = await deleteOffer(offerId);
            if (response.status === HttpStatusCode.NoContent || response.status === HttpStatusCode.Ok) {
                setOffers(offers.filter((o) => o.offerId !== offerId));
                setOpenMenuIndex(null);
                navigate("/company/offers");
            }
        } catch (error: any) {
          const errorMsg: string = error?.message || 'Failed to Delete offer. Please try again.'
          message.showMessage("error", errorMsg, "Delete Failed")
        }
    }


    const listAllOffers= async (pageNumber = 0) => {
        if (!company.id) return;
        try {
            const response = await getOffersByCompany(company.id, {
                page: pageNumber,
                size: 7
            });
            if (response && response.status == HttpStatusCode.Ok){
                setOffers(response.data.content)
                setPage(response.data)
                setLoading(false)
            }

        } catch (error: any) {
          const errorMsg: string = error?.message || 'Failed to load offers. Please try again.'
          message.showMessage("error", errorMsg, "Loading Failed")
        }
    }
    
    useEffect(()=>{
        listAllOffers(0);
    },[company.id])

    const handleNavigatePages = ({page}: {page: number})=> {
        listAllOffers(page);
    }
  return (
    <div className="w-full h-full bg-global/1 p-4 sm:p-6 md:p-8 xl:p-10 2xl:p-12 flex justify-center">
      <div className="w-full 2xl:max-w-[70%] 3xl:max-w-[80%] h-full flex flex-col gap-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl 2xl:text-3xl font-bold tracking-wider text-slate-900">
              Offer Listings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 tracking-wider">
              Manage your published positions and view live candidate applications.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <OfferCompanyLoading key={idx}/>
            ))
          ) : offers.length === 0 ? (
            <div className="flex-1 min-h-95 bg-white border border-dashed border-slate-300  flex flex-col items-center justify-center p-8 text-center shadow-xs">
              <div className="w-16 h-16 2xl:w-20 2xl:h-20 bg-orange-50 text-global rounded-full flex items-center justify-center mb-4">
                <SearchX className="w-8 h-8 2xl:w-10 2xl:h-10" />
              </div>
              <h3 className="text-base sm:text-lg 2xl:text-xl font-bold text-slate-800">
                No job postings found
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mt-1 mb-6">
                You haven't posted any jobs yet. Create your first opening to start receiving candidates.
              </p>
              <Link
                to="/company/offer/create"
                className="px-5 py-2.5 bg-global text-white text-xs sm:text-sm font-semibold  transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Job</span>
              </Link>
            </div>
          ) : (
            offers.map((offer, idx) => (
              <OfferCompanyCard key={idx} offer={offer} idx={idx} handleDelete={handleDelete} setOpenMenuIndex={setOpenMenuIndex} openMenuIndex={openMenuIndex}  />
            ))
          )}
        </div>

        {page && offers && offers.length > 0 && (
          <div className="w-full flex justify-center py-4">
            <PaginationComponent page={page} onSearch={handleNavigatePages} />
          </div>
        )}
      </div>
    </div>
  )
}

export default ListCompanyPage