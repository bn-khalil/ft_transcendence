import React from 'react'


const navItems = [
    {
        name: "find-jobs",
        path: "/find-jobs"
    },
    {
        name: "brows-companies",
        path: "/companies"
    }
]

function Header() {

  return (
    <nav className=' container mx-auto flex justify-between items-center py-2'>
        <div className="flex items-center">
          <div className="flex items-center gap-1">
            <div className="w-8 h-8 bg-global rounded-lg flex items-center justify-center"><span className="text-white font-bold text-lg">H</span></div>
            <span className="text-black font-bold text-2xl tracking-tight">irePath</span>
          </div>
            <ul className=' pl-15 flex'>
                {
                    navItems.map(ele =>(
                        <li className='px-2'>
                            <a href={ele.path}>{ele.name}</a>
                        </li>
                    ))
                }
            </ul>
        </div>
        <div className="flex items-center gap-4 ">
            <button className="px-5 py-2 text-sm font-medium text-global hover:text-global-hover cursor-pointer">Login</button>
            <button className="px-5 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 cursor-pointer">
            Sign Up
            </button>
        </div>
    </nav>
  )
}

export default Header