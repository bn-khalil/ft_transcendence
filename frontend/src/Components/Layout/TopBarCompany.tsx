import { Bell, Briefcase, Menu, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import useDataStore from '../../Pages/AuthPages/userStore'
import { useCompany } from '../../Pages/CompanyPages/CompanyProvider'
import useCompanyStore from '../../Pages/AuthPages/Companystore'

function TopBarCompany({ onToggle }: { onToggle: any }) {
  const company = useCompanyStore((state) => state.company)
  return (
<header className="h-16 sm:h-20 bg-white border-b border-slate-200 px-4 sm:px-6 md:px-8 flex items-center justify-between">
    <div className="flex items-center space-x-2.5 sm:space-x-4 md:space-x-5">
        <button type="button" onClick={onToggle} className="lg:hidden p-1 text-slate-700 hover:text-slate-900">
          <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
        
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-global/5 rounded-md shadow-sm text-center flex items-center justify-center">
        {
          company.logoUrl?
          <img src={company.logoUrl} className='w-full h-full object-cover rounded-md'/>
          :
          <Briefcase className='text-global'/>
        }
        </div>
        <h1 className="text-sm sm:text-base md:text-md font-semibold text-slate-900 leading-tight">
            <span className='text-[8px] sm:text-xs md:text-sm font-extralight block'>Company</span>
            {company.name}
        </h1>
    </div>

  <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
    <button className="p-1.5 sm:p-2 cursor-pointer transition-colors relative text-slate-600 hover:text-slate-900">
      <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
    </button>
    <Link 
      to="/company/offer/create" 
      className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 md:px-4 cursor-pointer flex items-center space-x-1.5 sm:space-x-2 md:space-x-3 bg-global border border-global text-white hover:bg-global-hover hover:text-white font-semibold text-xs sm:text-sm transition-colors rounded-xs"
    >
      <Plus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
      <span className="hidden sm:inline text-md">Post a job</span>
      <span className="sm:hidden">Post</span>
    </Link>
  </div>
</header>
  )
}

export default TopBarCompany
