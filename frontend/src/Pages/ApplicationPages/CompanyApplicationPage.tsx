import { ChevronsUpDown, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import type { ApplicationsCompany, ApplicationsList, Page } from '../../Services/Types';
import { getApplicationsByCompany } from '../../Services/ApplicationServices';
import { HttpStatusCode } from 'axios';
import { format } from 'date-fns';
import PaginationComponent from '../../Components/Common/PaginationComponent';

// const mockApplicants: Applicant[] = [
//   { id: '1', name: 'Jake Gyll', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face', score: 0.0, stage: 'Inreview', appliedDate: '13 July, 2021', role: 'Designer' },
//   { id: '2', name: 'Guy Hawkins', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face', score: 0.0, stage: 'Inreview', appliedDate: '13 July, 2021', role: 'JavaScript Dev' },
//   { id: '3', name: 'Cyndy Lillibridge', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face', score: 4.5, stage: 'Shortlisted', appliedDate: '12 July, 2021', role: 'Golang Dev' },
//   { id: '4', name: 'Rodolfo Goode', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face', score: 3.75, stage: 'Declined', appliedDate: '11 July, 2021', role: 'NET Dev' },
//   { id: '5', name: 'Leif Floyd', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face', score: 4.8, stage: 'Hired', appliedDate: '11 July, 2021', role: 'Graphic Design' },
//   { id: '6', name: 'Jenny Wilson', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face', score: 4.6, stage: 'Hired', appliedDate: '9 July, 2021', role: 'Designer' },
//   { id: '7', name: 'Jerome Bell', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=face', score: 4.0, stage: 'Interviewed', appliedDate: '5 July, 2021', role: 'Designer' },
//   { id: '8', name: 'Eleanor Pena', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=face', score: 3.9, stage: 'Declined', appliedDate: '5 July, 2021', role: 'Designer' },
//   { id: '9', name: 'Darrell Steward', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=face', score: 4.2, stage: 'Shortlisted', appliedDate: '3 July, 2021', role: 'Designer' },
//   { id: '10', name: 'Floyd Miles', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&crop=face', score: 4.1, stage: 'Interviewed', appliedDate: '1 July, 2021', role: 'Designer' },
// ];

const getStatusStyle = (status: ApplicationsList['status']) => {
      switch (status) {
      case 'IN_REVIEW':
        return 'border-[#fbbf24] text-[#d97706] bg-[#fffbeb]/50';
      case 'SHORTLISTED':
        return 'border-[#fb923c] text-[#ea580c] bg-[#fff7ed]/50';
      case 'REJECTED':
        return 'border-[#f87171] text-[#dc2626] bg-[#fef2f2]/50';
      case 'HIRED':
        return 'border-[#4ade80] text-[#16a34a] bg-[#f0fdf4]/50';
      case 'INTERVIEW':
        return 'border-[#38bdf8] text-[#0284c7] bg-[#f0f9ff]/50';
      default:
        return 'border-gray-200 text-gray-600 bg-gray-50';
    }
};

function CompanyApplicationPage() {

    const [applications, setApplications] = useState<ApplicationsCompany[]>([]);
    const [page, setPage] = useState<Page>();

      const listAllApplications = async (pageNumber = 0) => {
        try {
          const response = await getApplicationsByCompany("215027fe-5aa8-4f55-8253-270e1475ea11", {
              page: pageNumber,
              size: 7
          });
          if (response && response.status == HttpStatusCode.Ok){
            setApplications(response.data.content)
            setPage(response.data)
          }
          console.log(response);
        } catch (error: any) {}
      }
    
      useEffect(()=>{
        listAllApplications(0);
      },[])

      const handleNavigatePages = ({page}: {page: number})=> {
        listAllApplications(page);
      }

  return (
        <div className="p-8 h-screen flex flex-col overflow-hidden">
    {/* Fixed Header Toolbar */}
    <div className="flex items-center justify-between gap-4 mb-6 shrink-0">
        <h1 className="text-lg text-slate-900 font-semibold tracking-tight">Total Applications: <span className='text-global'>{page?.totalItems}</span> </h1>
        <div className="flex items-center gap-2">
            {/* Search Input */}
            <div className="relative">
                <Search className="w-5 h-5 absolute text-gray-400 left-3 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    placeholder="Search Applicants"
                    className="pl-9 pr-4 py-2 border border-slate-200 text-sm placeholder:text-xs placeholder:text-gray-400 focus:outline-none focus:border-[#f97316] w-64 transition-all"
                />
            </div>
            <button className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 text-sm font-medium text-slate-900 hover:bg-slate-50 transition-colors">
                <SlidersHorizontal className="w-4 h-4 text-slate-600" />
                <span>Filter</span>
            </button>
        </div>
    </div>

    {/* Scrollable Table Area */}

    <div className="flex flex-col justify-between h-[75vh] gap-4">
        <div className="border border-slate-200 bg-white overflow-hidden flex-1 flex flex-col">
            <table className="w-full h-full text-left text-sm table-fixed border-collapse">
                <thead className="border-b border-slate-200 bg-white shadow-xs shrink-0">
                    <tr className="text-gray-500 font-medium text-xs">
                        <th className="py-4 px-6 font-semibold text-gray-600 w-[30%] bg-white">
                            <div className="flex items-center gap-1.5 cursor-pointer">
                                <span>Full Name</span>
                                <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                            </div>
                        </th>
                        <th className="py-4 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                            <div className="flex items-center gap-1.5 cursor-pointer">
                                <span>Hiring Stage</span>
                                <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                            </div>
                        </th>
                        <th className="py-4 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                            <div className="flex items-center gap-1.5 cursor-pointer">
                                <span>Applied Date</span>
                                <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                            </div>
                        </th>
                        <th className="py-4 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                            <div className="flex items-center gap-1.5 cursor-pointer">
                                <span>Job Role</span>
                                <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                            </div>
                        </th>
                        <th className="py-4 px-6 font-semibold text-gray-600 text-right w-[16%] bg-white">
                            <div className="flex items-center justify-end gap-1.5 cursor-pointer">
                                <span>Action</span>
                                <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                            </div>
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-slate-100">
                    {applications.map((applicant, idx) => (
                        <tr
                            key={idx}
                            className={`h-[14.28%] transition-colors ${
                                idx % 2 === 1 ? 'bg-global/5' : 'bg-white'
                            }`}
                        >
                            <td className="px-6 font-semibold text-slate-900">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full shrink-0 overflow-hidden flex items-center justify-center border border-orange-200/60 bg-[#fff7ed] text-[#ea580c] text-xs font-bold select-none">
                                        {applicant.userPhoto ? (
                                            <img
                                                src={applicant.userPhoto}
                                                alt={applicant.username}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span>
                                                {applicant.username
                                                    ? applicant.username
                                                        .split(' ')
                                                        .map((n: string) => n[0])
                                                        .slice(0, 2)
                                                        .join('')
                                                        .toUpperCase()
                                                    : 'U'}
                                            </span>
                                        )}
                                    </div>
                                    <span className="truncate">{applicant.username}</span>
                                </div>
                            </td>

                            <td className="px-4">
                                <span
                                    className={`inline-block px-3 py-1.5 rounded-full border text-xs font-semibold ${getStatusStyle(applicant.status)}`}
                                >
                                    {applicant.status}
                                </span>
                            </td>

                            <td className="px-4 text-slate-600 font-normal text-xs">
                                {applicant.appliedDate ? format(applicant.appliedDate, 'MMMM d, yyyy') : 'N/A'}
                            </td>

                            <td className="px-4 text-slate-800 font-medium text-xs">
                                {applicant.offerTitle}
                            </td>

                            <td className="px-6 text-right">
                                <Link
                                    to={'/'}
                                    className="inline-block px-5 py-2.5 border border-global text-global bg-global/10 font-semibold text-xs transition-colors shadow-sm whitespace-nowrap"
                                >
                                    See Application
                                </Link>
                            </td>
                        </tr>
                    ))}

                    {applications.length < 7 &&
                        Array.from({ length: 7 - applications.length }).map((_, emptyIdx) => (
                            <tr
                                key={`empty-${emptyIdx}`}
                                className={`h-[14.28%] select-none pointer-events-none ${
                                    (applications.length + emptyIdx) % 2 === 1 ? 'bg-global/5' : 'bg-white'
                                }`}
                            >
                                <td colSpan={5} className="px-6">&nbsp;</td>
                            </tr>
                        ))}
                </tbody>
            </table>
        </div>

        <div className="flex justify-center">
            {page && applications && applications.length > 0 && (
                <PaginationComponent page={page} onSearch={handleNavigatePages} />
            )}
        </div>
    </div>

</div>

  )
}

export default CompanyApplicationPage