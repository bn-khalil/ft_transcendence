
import { FileText, FolderSearch, MoreHorizontal, Search } from "lucide-react";
import { applicationProcess } from "../../constants/NavItems"
import PaginationComponent from "../../Components/Common/PaginationComponent";
import { useEffect, useState } from "react";
import type { Application, ApplicationsList, Page } from "../../Services/Types";
import { getApplicationsByUser } from "../../Services/ApplicationServices";
import { HttpStatusCode } from "axios";
import { format } from "date-fns";
import useDataStore from "../AuthPages/store";

const getStatusStyle = (status: Application['reviewProcess']) => {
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

function UserApplicationPage() {
  const[applications, setApplications] = useState<ApplicationsList[]>([]);
  const [page, setPage] = useState<Page>();
  const [category, setCategory] = useState("");
  const state = useDataStore(state=>state.user);

  const listAllApplications = async (pageNumber = 0, category?: string) =>{
    console.log(state.id)
    try {
      const response = await getApplicationsByUser(state.id, {
          page: pageNumber,
          size: 7
      }, category);
      if (response && response.status == HttpStatusCode.Ok){
        setApplications(response.data.content)
        console.log(response.data.content)
        setPage(response.data)
      }
    } catch (error: any) {}
  }

  useEffect(()=>{
    listAllApplications(0);
  },[])

  const handleNavigatePages = ({page}: {page: number})=> {
      switch(category){
        case "In Review":
          listAllApplications(page, "IN_REVIEW");
          break;
        case "Shortlistes":
          listAllApplications(page, "SHORTLISTED");
          break;
        case "Interviewing":
          listAllApplications(page, "INTERVIEW");
          break;
        case "Hireing":
          listAllApplications(page, "HIRED");
          break;
        case "Rejecting":
          listAllApplications(page, "REJECTED");
          break;

      default:
        listAllApplications(page);
    }

  }

  const handleApplicationsByCategories = (category: string)=> {
    switch(category){
      case "In Review":
        listAllApplications(0, "IN_REVIEW");
        break;
      case "Shortlistes":
        listAllApplications(0, "SHORTLISTED");
        break;
      case "Interviewing":
        listAllApplications(0, "INTERVIEW");
        break;
      case "Hireing":
        listAllApplications(0, "HIRED");
        break;
      case "Rejecting":
        listAllApplications(0, "REJECTED");
        break;

      default:
        listAllApplications(0);
    }
    setCategory(category);
  }

  return (
    <div className="mt-6">
      <h1 className="text-xl text-slate-900 font-bold tracking-tight px-8">Keep it up, {state.firstname}</h1>
      <p className=" tracking-widest mt-2 px-8">Here is job applications status</p>
      <div className="">
        <nav className=" space-x-10 mt-8 border-b pb-3 px-8 border-gray-200">
          {
            applicationProcess.map((e)=>
              <span className={`${e == category ? "text-global border-b-2 ":""} pb-3 cursor-pointer hover:text-global`} onClick={() => handleApplicationsByCategories(e)}>
                {e}
              </span>
            )
          }
        </nav>
        <div className="p-8">
          <h1 className="text-lg text-slate-900 font-semibold tracking-tight">Applications History</h1>


          {/* <div className="">
            <div className=" grid grid-rows-3">
              <span>#</span>
              <span>Company Names</span>
              <span>Roles</span>
              <span>Date Applied</span>
              <span>Status</span>
            </div>
          </div> */}


      <div className="w-full mt-5 h-[62vh] flex flex-col justify-between">
        <table className="w-full text-left text-xs">
          
          <thead>
            <tr className="border-b border-slate-200 font-medium ">
              <th className="py-3 px-4 w-12 font-normal">#</th>
              <th className="py-3 px-4 font-normal">Company Name</th>
              <th className="py-3 px-4 font-normal">Roles</th>
              <th className="py-3 px-4 font-normal">Date Applied</th>
              <th className="py-3 px-4 font-normal">Status</th>
              <th className="py-3 px-4 w-10"></th>
            </tr>
          </thead>

          <tbody className=" cursor-pointer">
            {
              applications && applications.length > 0 ? (
                applications.map((item, idx) => (
                  <tr 
                    // key={item.id}
                    className={idx % 2 === 1 ? 'bg-global/5' : 'bg-white'}
                  >
                    <td className="py-4 px-4 text-slate-500">{idx}</td>
  
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded shrink-0 overflow-hidden flex items-center justify-center">
                          {item.companyPhoto ? (
                            <img
                              src={item.companyPhoto}
                              alt={item.companyName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                              <svg
                                className="w-full h-full"
                                viewBox="0 0 32 32"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
  
                                <rect width="32" height="32" rx="6" fill="#fff7ed" />
                                <rect x="0.5" y="0.5" width="31" height="31" rx="5.5" stroke="#e5e7eb" />
  
                                <path
                                  d="M6 25H26"
                                  stroke="#6b7280"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                />
                                <path
                                  d="M8 25V9L17 5V25"
                                  stroke="#6b7280"
                                  strokeWidth="1.5"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M17 13L24 16.5V25"
                                  stroke="#6b7280"
                                  strokeWidth="1.5"
                                  strokeLinejoin="round"
                                />
  
  
                                <path
                                  d="M11 11H14M11 15H14M11 19H14"
                                  stroke="#f97316"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                />
                              </svg>
                          )}
                        </div>
                        <span className="font-semibold text-slate-800">{item.companyName}</span>
                      </div>
                    </td>
  
                    <td className="py-4 px-4 text-slate-600 font-normal">{item.offerTitle}</td>
  
                    <td className="py-4 px-4 text-slate-600 font-normal">{ item.appliedDate ? format(item.appliedDate, 'MMMM d, yyyy') : 'N/A'}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-block px-3 py-1 rounded-full border text-[11px] font-medium ${getStatusStyle(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button className="text-slate-400 hover:text-slate-600 p-1">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ):(
                <tr>
                  <td colSpan={6} className="py-20 px-6 text-center">
                    <div className="flex flex-col items-center justify-center max-w-lg mx-auto">
                      
                      <div className="relative mb-6">
                        <div className="w-24 h-24 rounded-3xl bg-orange-50 border border-orange-200/80 flex items-center justify-center shadow-xs">
                          <FolderSearch className="w-12 h-12 text-[#f97316]" strokeWidth={1.5} />
                        </div>

                        <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                          <FileText className="w-4 h-4 text-slate-400" />
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-2">
                        No Applications Found
                      </h3>
                      <p className="text-sm text-slate-500 leading-relaxed max-w-sm mb-8">
                        Your application list is currently empty. Start exploring open positions and submit your profile.
                      </p>

                      <a
                        href="/jobs"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#f97316] hover:bg-orange-600 transition-all rounded-lg shadow-xs hover:shadow-md active:scale-[0.98]"
                      >
                        <Search className="w-4 h-4" />
                        <span>Search Available Jobs</span>
                      </a>

                    </div>
                  </td>
                </tr>
              )
            }
          </tbody>
        </table>
        <div className="w-full flex justify-center">
          {page && applications && applications.length > 0 && <PaginationComponent page={page} onSearch={handleNavigatePages}/>}
        </div>
      </div>
        </div>
      </div>
    </div>
  )
}

export default UserApplicationPage