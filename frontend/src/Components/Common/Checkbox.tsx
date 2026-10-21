import { type ReactNode } from 'react'

function Checkbox({children, checked = false, onChange, word}:{children:ReactNode, checked?:boolean, onChange:any, word:string}) {
  
  return (
    <label className="flex items-center justify-between text-sm cursor-pointer select-none">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          defaultChecked={checked}
          onChange={()=>onChange(word)}
          className="peer appearance-none w-5 h-5 border border-gray-200 rounded bg-white checked:bg-[#FF7A1A] checked:border-[#FF7A1A] cursor-pointer transition-colors"
        />
        <svg
            className="w-3.5 h-3.5 text-white absolute  hidden peer-checked:block"
            viewBox="-3 0 20 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        <span className='hover:text-gray-800 transition-colors'>{children}</span>
      </div>
    </label>
  )
}

export default Checkbox