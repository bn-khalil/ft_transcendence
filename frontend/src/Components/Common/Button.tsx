import type { ButtonProps } from "../../Services/Types"



function Button({className,value, type="button", onClick}: ButtonProps) {
  return (
    <button onClick={onClick} type={type} className={`hp-primary ${className ?? ''}`}>
        {value}
    </button>
  )
}

export default Button
