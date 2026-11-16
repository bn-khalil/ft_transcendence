import { useNavigate } from "react-router-dom"
import useUserStore from "../../Pages/AuthPages/userStore"

function Logo({className}:{className?:string}) {
    const navigate = useNavigate();
    const role = useUserStore((s) => s.user.role);

    const handleClick = () => {
        if (role === "COMPANY") navigate("/company/dashboard");
        else if (role === "USER") navigate("/home");
        else navigate("/");
    };

    return (
        <div className="flex items-center gap-1 cursor-pointer" onClick={handleClick}>
            <div className="w-8 h-8 max-md:w-6 max-md:h-6 bg-global rounded-lg max-md:rounded-md flex items-center justify-center"><span className="text-white font-bold text-lg">H</span></div>
            <span className={`${className} font-bold text-2xl max-md:text-sm`}>irePath</span>
        </div>
    )
}

export default Logo