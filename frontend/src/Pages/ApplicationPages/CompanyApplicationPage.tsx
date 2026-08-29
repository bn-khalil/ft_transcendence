import { ChevronsUpDown, MoreHorizontal, Search, SlidersHorizontal, Star } from 'lucide-react'
import React from 'react'
import { Link } from 'react-router-dom';

const mockApplicants: Applicant[] = [
  { id: '1', name: 'Jake Gyll', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face', score: 0.0, stage: 'Inreview', appliedDate: '13 July, 2021', role: 'Designer' },
  { id: '2', name: 'Guy Hawkins', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face', score: 0.0, stage: 'Inreview', appliedDate: '13 July, 2021', role: 'JavaScript Dev' },
  { id: '3', name: 'Cyndy Lillibridge', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face', score: 4.5, stage: 'Shortlisted', appliedDate: '12 July, 2021', role: 'Golang Dev' },
  { id: '4', name: 'Rodolfo Goode', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face', score: 3.75, stage: 'Declined', appliedDate: '11 July, 2021', role: 'NET Dev' },
  { id: '5', name: 'Leif Floyd', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face', score: 4.8, stage: 'Hired', appliedDate: '11 July, 2021', role: 'Graphic Design' },
  { id: '6', name: 'Jenny Wilson', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face', score: 4.6, stage: 'Hired', appliedDate: '9 July, 2021', role: 'Designer' },
  { id: '7', name: 'Jerome Bell', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=face', score: 4.0, stage: 'Interviewed', appliedDate: '5 July, 2021', role: 'Designer' },
  { id: '8', name: 'Eleanor Pena', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=face', score: 3.9, stage: 'Declined', appliedDate: '5 July, 2021', role: 'Designer' },
  { id: '9', name: 'Darrell Steward', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=face', score: 4.2, stage: 'Shortlisted', appliedDate: '3 July, 2021', role: 'Designer' },
  { id: '10', name: 'Floyd Miles', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&crop=face', score: 4.1, stage: 'Interviewed', appliedDate: '1 July, 2021', role: 'Designer' },
];

interface Applicant {
  id: string;
  name: string;
  avatar: string;
  score: number;
  stage: 'Inreview' | 'Shortlisted' | 'Declined' | 'Hired' | 'Interviewed';
  appliedDate: string;
  role: string;
}

const getStageBadgeStyle = (stage: Applicant['stage']) => {
    switch (stage) {
      case 'Inreview':
        return 'border-[#fbbf24] text-[#d97706] bg-[#fffbeb]/50';
      case 'Shortlisted':
        return 'border-[#fb923c] text-[#ea580c] bg-[#fff7ed]/50';
      case 'Declined':
        return 'border-[#f87171] text-[#dc2626] bg-[#fef2f2]/50';
      case 'Hired':
        return 'border-[#4ade80] text-[#16a34a] bg-[#f0fdf4]/50';
      case 'Interviewed':
        return 'border-[#38bdf8] text-[#0284c7] bg-[#f0f9ff]/50';
      default:
        return 'border-gray-200 text-gray-600 bg-gray-50';
    }
  };
function CompanyApplicationPage() {

  return (
        <div className="p-8 h-screen flex flex-col overflow-hidden">
    {/* Fixed Header Toolbar */}
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6 shrink-0">
        <h1 className="text-lg text-slate-900 font-semibold tracking-tight">Total Applications: 19</h1>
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
    <div className="border border-slate-200 flex-1 min-h-0 overflow-y-auto">
        <table className="w-full text-left text-sm table-fixed border-collapse">
            {/* Sticky Table Header */}
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-white shadow-xs">
                <tr className="text-gray-500 font-medium text-xs">
                    <th className="py-3.5 px-6 font-semibold text-gray-600 w-[30%] bg-white">
                        <div className="flex items-center gap-1.5 cursor-pointer">
                            <span>Full Name</span>
                            <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                        </div>
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                        <div className="flex items-center gap-1.5 cursor-pointer">
                            <span>Hiring Stage</span>
                            <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                        </div>
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                        <div className="flex items-center gap-1.5 cursor-pointer">
                            <span>Applied Date</span>
                            <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                        </div>
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-gray-600 w-[18%] bg-white">
                        <div className="flex items-center gap-1.5 cursor-pointer">
                            <span>Job Role</span>
                            <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                        </div>
                    </th>
                    <th className="py-3.5 px-6 font-semibold text-gray-600 text-right w-[16%] bg-white">
                        <div className="flex items-center justify-end gap-1.5 cursor-pointer">
                            <span>Action</span>
                            <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />
                        </div>
                    </th>
                </tr>
            </thead>

            {/* Scrollable Body Content */}
            <tbody className="divide-y divide-slate-100">
                {mockApplicants.map((applicant, idx) => (
                    <tr
                        key={applicant.id}
                        className={`transition-colors ${
                            idx % 2 === 1 ? 'bg-global/5' : 'bg-white'
                        }`}
                    >
                        <td className="py-4 px-6 font-semibold text-slate-900">
                            <div className="flex items-center gap-3">
                                <img
                                    src={applicant.avatar}
                                    alt={applicant.name}
                                    className="w-9 h-9 rounded-full object-cover shrink-0"
                                />
                                <span className="truncate">{applicant.name}</span>
                            </div>
                        </td>

                        <td className="py-4 px-4">
                            <span
                                className={`inline-block px-3 py-1.5 rounded-full border text-xs font-semibold ${getStageBadgeStyle(applicant.stage)}`}
                            >
                                {applicant.stage}
                            </span>
                        </td>

                        <td className="py-4 px-4 text-slate-600 font-normal text-xs">
                            {applicant.appliedDate}
                        </td>

                        <td className="py-4 px-4 text-slate-800 font-medium text-xs">
                            {applicant.role}
                        </td>

                        <td className="py-4 px-6 text-right">
                            <Link
                                to={'/'}
                                className="inline-block px-5 py-2.5 border border-global text-global bg-global/10 font-semibold text-xs transition-colors shadow-sm whitespace-nowrap"
                            >
                                See Application
                            </Link>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
</div>

  )
}

export default CompanyApplicationPage