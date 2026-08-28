
import { MoreHorizontal } from "lucide-react";
import { applicationProcess } from "../../constants/NavItems"
import PaginationComponent from "../../Components/Common/PaginationComponent";

interface ApplicationItem {
  id: number;
  companyName: string;
  logoLetter: string;
  logoBg: string;
  role: string;
  dateApplied: string;
  status: 'In Review' | 'Shortlisted' | 'Offered' | 'Interviewing' | 'Unsuitable';
}

const APPLICATIONS_DATA: ApplicationItem[] = [
  {
    id: 1,
    companyName: 'Nomad',
    logoLetter: 'N',
    logoBg: 'bg-emerald-500',
    role: 'Social Media Assistant',
    dateApplied: '24 July 2021',
    status: 'In Review',
  },
  {
    id: 2,
    companyName: 'Udacity',
    logoLetter: 'U',
    logoBg: 'bg-sky-500',
    role: 'Social Media Assistant',
    dateApplied: '20 July 2021',
    status: 'Shortlisted',
  },
  {
    id: 3,
    companyName: 'Packer',
    logoLetter: 'P',
    logoBg: 'bg-rose-500',
    role: 'Social Media Assistant',
    dateApplied: '16 July 2021',
    status: 'Offered',
  },
  {
    id: 4,
    companyName: 'Divvy',
    logoLetter: 'D',
    logoBg: 'bg-slate-900',
    role: 'Social Media Assistant',
    dateApplied: '14 July 2021',
    status: 'Interviewing',
  },
  {
    id: 5,
    companyName: 'DigitalOcean',
    logoLetter: 'DO',
    logoBg: 'bg-blue-500',
    role: 'Social Media Assistant',
    dateApplied: '10 July 2021',
    status: 'Unsuitable',
  },
];

const getStatusStyle = (status: ApplicationItem['status']) => {
  switch (status) {
    case 'In Review':
      return 'text-amber-500 border-amber-300';
    case 'Shortlisted':
      return 'text-emerald-500 border-emerald-300';
    case 'Offered':
      return 'text-indigo-600 border-indigo-400';
    case 'Interviewing':
      return 'text-amber-500 border-amber-300';
    case 'Unsuitable':
      return 'text-rose-500 border-rose-300';
    default:
      return 'text-gray-500 border-gray-200';
  }
};

function UserApplicationPage() {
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


      <div className="w-full overflow-x-auto mt-5">
        <table className="w-full text-left text-xs">
          
          <thead>
            <tr className="border-b border-slate-200 font-medium">
              <th className="py-3 px-4 w-12 font-normal">#</th>
              <th className="py-3 px-4 font-normal">Company Name</th>
              <th className="py-3 px-4 font-normal">Roles</th>
              <th className="py-3 px-4 font-normal">Date Applied</th>
              <th className="py-3 px-4 font-normal">Status</th>
              <th className="py-3 px-4 w-10"></th>
            </tr>
          </thead>

          <tbody className="">
            {APPLICATIONS_DATA.map((item, idx) => (
              <tr 
                key={item.id}
                className={idx % 2 === 1 ? 'bg-global/5' : 'bg-white'}
              >
                <td className="py-4 px-4 text-slate-500">{item.id}</td>

                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded ${item.logoBg} text-white font-bold flex items-center justify-center text-xs`}>
                      {item.logoLetter}
                    </div>
                    <span className="font-semibold text-slate-800">{item.companyName}</span>
                  </div>
                </td>

                <td className="py-4 px-4 text-slate-600 font-normal">{item.role}</td>

                <td className="py-4 px-4 text-slate-600 font-normal">{item.dateApplied}</td>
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
        {/* <PaginationCPaginationComponentomponent p /> */}
      </div>
        </div>
      </div>
    </div>
  )
}

export default UserApplicationPage