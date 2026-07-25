import type { ButtonProps } from "../../Services/Types"



function Button({className,value}:ButtonProps) {
  return (
    <button className={` ${className} px-5 py-2 text-sm font-medium text-white bg-global hover:bg-global-hover cursor-pointer transition-colors`}>
        {value}
    </button>
  )
}

export default Button