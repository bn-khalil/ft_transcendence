import { Bell, Plus } from 'lucide-react'
import React from 'react'
import { Link } from 'react-router-dom'

function TopBarCompany() {
    const generateTitle = (path: string) => {
        switch(path){
        case "/dashboard":
            return "Dashboard"
        case "/@me/chats":
            return "Messages"
        case "/@me/applications":
            return "My Applications"
        case "/jobs":
            return "Find Jobs"
        case "/companies":
            return "Browse Companies"
        case "/@me/profile":
            return "Profile"
    
        }
    }
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
        <div className="flex items-center space-x-5">
            <div className="w-10 h-10 bg-global rounded-md shadow-md text-center"></div>
            <h1 className="text-lg font-semibold text-slate-900">
                <span className='text-sm font-extralight'>Company</span>
                <br/>
                Nomad
            </h1>
        </div>


      <div className="flex items-center gap-4">
        <button className="p-2 cursor-pointer transition-colors relative">
          <Bell className="w-5 h-5" />
        </button>
        <Link to="/company/offer/create" className="px-4 py-2 cursor-pointer flex items-center space-x-3 bg-global border border-global text-white hover:bg-global-hover hover:text-white font-semibold text-sm transition-colors">
          <Plus/>
          <span>Post a job</span>
        </Link>
      </div>
    </header>
  )
}

export default TopBarCompany