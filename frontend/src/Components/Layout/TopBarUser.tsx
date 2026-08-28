import { Bell } from "lucide-react"
import { Link } from "react-router-dom"


function TopBarUser() {
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
      <h1 className="text-2xl font-black text-slate-900">
        My Applications
      </h1>

      <div className="flex items-center gap-4">
        <Link to="/" className="px-3 py-2 cursor-pointer border border-global text-global hover:bg-global hover:text-white font-semibold text-sm transition-colors">
          Back to homepage
        </Link>
        <button className="p-2 cursor-pointer transition-colors relative">
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </header>
  )
}

export default TopBarUser