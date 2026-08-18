import { Link } from "react-router-dom"
import { applicationProcess } from "../../constants/NavItems"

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
          <div className="">
            <div className=" grid grid-rows-3">
              <span>#</span>
              <span>Company Names</span>
              <span>Roles</span>
              <span>Date Applied</span>
              <span>Status</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserApplicationPage