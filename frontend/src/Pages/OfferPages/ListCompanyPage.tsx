import { ChevronsUpDown, MoreHorizontal } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { OfferList, Page } from '../../Services/Types';
import { HttpStatusCode } from 'axios';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import { getOffersByCompany } from '../../Services/OfferServices';
import { format } from 'date-fns';

function ListCompanyPage() {
    const [offers, setOffers] = useState<OfferList[]>([]);
    const [page, setPage] = useState<Page>();
    const [loading, setLoading] = useState(true);

    const listAllOffers= async (pageNumber = 0) => {
        console.log("hello this")
        try {
            const response = await getOffersByCompany("215027fe-5aa8-4f55-8253-270e1475ea11", {
                page: pageNumber,
                size: 7
            });
            if (response && response.status == HttpStatusCode.Ok){
                setOffers(response.data.content)
                setPage(response.data)
                setLoading(false)
            }
            console.log(response);
        } catch (error: any) {}
    }
    
    useEffect(()=>{
        listAllOffers(0);
        console.log(loading)
    },[])

    const handleNavigatePages = ({page}: {page: number})=> {
        listAllOffers(page);
    }
  return (
    <div className='p-8 h-screen flex flex-col overflow-hidden'>
        <div className="flex items-center justify-between gap-4 mb-6 shrink-0">
            <div className="">
                <h1 className="text-lg text-slate-900 font-semibold tracking-tight">Job Listing</h1>
                <p className='text-xs'>Here is your jobs listing status from July 19 - July 25.</p>
            </div>
            
        </div>

        <div className="flex flex-col justify-between h-[75vh] gap-4">
            <div className="border border-slate-200 bg-white overflow-hidden flex-1 flex flex-col">
                <table className="w-full h-full text-left text-sm table-fixed border-collapse">
                    <thead className="border-b border-slate-200 bg-white shadow-xs shrink-0">
                        <tr className="text-gray-500 font-medium text-xs">
                            <th className="py-4 px-6 font-semibold text-gray-600 w-[25%] bg-white">
                                <div className="flex items-center gap-1.5 cursor-pointer">
                                    <span>Roles</span>
                                    <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                                </div>
                            </th>
                            <th className="py-4 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                                <div className="flex items-center gap-1.5 cursor-pointer">
                                    <span>Status</span>
                                    <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                                </div>
                            </th>
                            <th className="py-4 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                                <div className="flex items-center gap-1.5 cursor-pointer">
                                    <span>Date Posted</span>
                                    <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                                </div>
                            </th>
                            <th className="py-4 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                                <div className="flex items-center gap-1.5 cursor-pointer">
                                    <span>Job Role</span>
                                    <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                                </div>
                            </th>
                            <th className="py-4 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                                <div className="flex items-center gap-1.5 cursor-pointer">
                                    <span>Job Type</span>
                                    <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                                </div>
                            </th>
                            <th className="py-4 px-4 font-semibold text-gray-600 w-[10%] bg-white">
                                <div className="flex items-center gap-1.5 cursor-pointer">
                                    <span>Applications</span>
                                    <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                                </div>
                            </th>
                            <th className='w-[6%]'></th>
                        </tr>
                    </thead>
                <tbody>
                {loading || offers == null ? (
                    Array.from({ length: 7 }).map((_, idx) => (
                    <tr
                        key={`skeleton-${idx}`}
                        className="h-[14%] border-b border-slate-100 animate-pulse"
                    >
                        <td className="px-6">
                        <div className="h-5 w-36 bg-slate-200 rounded"></div>
                        </td>
                        <td className="px-4">
                        <div className="h-5 w-14 bg-slate-200 rounded-full"></div>
                        </td>
                        <td className="px-4">
                        <div className="h-5 w-20 bg-slate-200 rounded"></div>
                        </td>
                        <td className="px-4">
                        <div className="h-5 w-20 bg-slate-200 rounded"></div>
                        </td>
                        <td className="px-4">
                        <div className="h-5 w-16 bg-slate-200 rounded-full"></div>
                        </td>
                        <td className="px-4">
                        <div className="h-5 w-8 bg-slate-200 rounded"></div>
                        </td>
                        <td className="px-4">
                        <div className="h-5 w-12 bg-slate-200 rounded"></div>
                        </td>
                        <td className="px-6 text-right">
                        <div className="h-4 w-4 bg-slate-200 rounded ml-auto"></div>
                        </td>
                    </tr>
                    ))
                ) : (
                    offers.map((offer, idx) => (
                        <tr
                            key={offer.offerId || idx}
                            className={`h-[14%] transition-colors ${
                            idx % 2 === 1 ? 'bg-global/5' : 'bg-white'
                            }`}
                        >

                            <td className="px-6 text-xs font-bold text-slate-700">
                                {offer.offerTitle}
                            </td>

                            <td className="px-4">
                                <span className="inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full border border-emerald-300 text-emerald-400 bg-white text-xs font-semibold">
                                    <span>Live</span>
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                    </span>
                                </span>
                            </td>

                            <td className="px-4 text-xs text-slate-600">
                                {offer.datePosted ? format(new Date(offer.datePosted), 'dd MMM yyyy') : '20 May 2020'}
                            </td>


                            <td className="px-4 text-xs text-slate-600">
                                {offer.dueDate ? format(new Date(offer.dueDate), 'dd MMM yyyy') : '24 May 2020'}
                            </td>

                            <td className="px-4">
                                <span className=" px-3 py-1.5 rounded-full border border-global text-global bg-orange-50/50 text-xs font-semibold">
                                    {offer.jobType || 'Fulltime'}
                                </span>
                            </td>

        
                            <td className="px-4 text-xs text-slate-800 text-center">
                                {offer.applications ?? 0}
                            </td>

                            <td className="px-6 text-right">
                                <button className="text-slate-500 hover:text-slate-800">
                                    <MoreHorizontal className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))
                )}
                </tbody>
                </table>
            </div>
            <div className="w-full flex justify-center">
                {page && offers && offers.length > 0 && <PaginationComponent page={page} onSearch={handleNavigatePages}/>}
            </div>
        </div>
    </div>
  )
}

export default ListCompanyPage