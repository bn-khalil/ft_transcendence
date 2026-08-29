
import { Building, Building2, MoreHorizontal } from "lucide-react";
import { applicationProcess } from "../../constants/NavItems"
import PaginationComponent from "../../Components/Common/PaginationComponent";
import { useEffect, useState } from "react";
import type { Application, ApplicationsList, Page } from "../../Services/Types";
import { getApplicationsByUser } from "../../Services/ApplicationServices";
import { HttpStatusCode } from "axios";
import { format } from "date-fns";

const getStatusStyle = (status: Application['reviewProcess']) => {
  switch (status) {
    case 'IN_REVIEW':
      return 'text-amber-500 border-amber-300';
    case 'SHORTLISTED':
      return 'text-emerald-500 border-emerald-300';
    case 'HIRED':
      return 'text-indigo-600 border-indigo-400';
    case 'INTERVIEW':
      return 'text-amber-500 border-amber-300';
    case 'REJECTED':
      return 'text-rose-500 border-rose-300';
    default:
      return 'text-gray-500 border-gray-200';
  }
};

function UserApplicationPage() {
  const[applications, setApplications] = useState<ApplicationsList[]>([]);
  const [page, setPage] = useState<Page>();


  const listAllApplications = async (pageNumber = 0) =>{
    try {
      const response = await getApplicationsByUser("7f4e9184-2e6c-48c8-b572-c5df0cb32115", {
          page: pageNumber,
          size: 7
      });
      if (response && response.status == HttpStatusCode.Ok){
        setApplications(response.data.content)
        setPage(response.data)
      }
      console.log(response);
    } catch (error: any) {
      
    }
  }

  useEffect(()=>{
    listAllApplications(0);
  },[])

  const handleNavigatePages = ({page}: {page: number})=> {
    listAllApplications(page);
  }

  return (
    <div className="mt-6">
      <h1 className="text-xl text-slate-900 font-bold tracking-tight px-8">Keep it up, Bn</h1>
      <p className=" tracking-widest mt-2 px-8">Here is job applications status</p>
      <div className="">
        <nav className=" space-x-10 mt-8 border-b pb-3 px-8 border-gray-200">
          {
            applicationProcess.map((e)=>
              <span className=" cursor-pointer hover:text-global">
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
            {applications.map((item, idx) => (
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
            ))}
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