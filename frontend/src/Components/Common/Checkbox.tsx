import { type ReactNode } from 'react'

export interface CheckBoxProps {
  children:ReactNode,
  checked?:boolean,
  onChange: (word: string) => void,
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
          className="size-4 shrink-0 cursor-pointer accent-[var(--hp-action)]"
        />
        <span className='hover:text-gray-800 transition-colors'>{children}</span>
      </div>
    </label>
  )
}

export default Checkbox
