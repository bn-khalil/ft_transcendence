import { ChevronsUpDown } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import type { Page } from '../../Services/Types';
import { HttpStatusCode } from 'axios';
import PaginationComponent from '../../Components/Common/PaginationComponent';
import { getOffersByCompany } from '../../Services/OfferServices';

function ListCompanyPage() {
    const [offers, setOffers] = useState<[]>([]);
    const [page, setPage] = useState<Page>();

    const listAllOffers= async (pageNumber = 0) => {
        try {
            const response = await getOffersByCompany("215027fe-5aa8-4f55-8253-270e1475ea11", {
                page: pageNumber,
                size: 7
            });
            if (response && response.status == HttpStatusCode.Ok){
                setOffers(response.data.content)
                setPage(response.data)
            }
            console.log(response);
        } catch (error: any) {}
    }
    
    useEffect(()=>{
        listAllOffers(0);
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
                            <th className="py-4 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                                <div className="flex items-center gap-1.5 cursor-pointer">
                                    <span>Applications</span>
                                    <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody>

                    </tbody>
                </table>
                <div className="w-full flex justify-center">
                {page && offers && offers.length > 0 && <PaginationComponent page={page} onSearch={handleNavigatePages}/>}
                </div>
            </div>
        </div>
    </div>
  )
}

export default ListCompanyPage