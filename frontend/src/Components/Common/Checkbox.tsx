import { type ReactNode } from 'react'

export interface CheckBoxProps {
  children:ReactNode,
  checked?:boolean,
  onChange:any,
  word:string
}

function Checkbox({children, checked = false, onChange, word}:CheckBoxProps) {
  return (
    <label className="flex items-center justify-between text-sm cursor-pointer select-none">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={()=>onChange(word)}
          className=" appearance-none w-5 h-5 border border-gray-200 rounded bg-white checked:bg-[#FF7A1A] checked:border-[#FF7A1A] cursor-pointer transition-colors"
        />
        <span className='hover:text-gray-800 transition-colors'>{children}</span>
      </div>
    </label>
  )
}

export default Checkbox