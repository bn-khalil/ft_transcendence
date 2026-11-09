import { useState } from 'react'
import Logo from '../Common/Logo'
import { Menu, X } from 'lucide-react';
import Button from '../Common/Button';
import { navItems } from '../../constants/NavItems';
import { Link, useNavigate } from 'react-router-dom';
import useUserStore from '../../Pages/AuthPages/userStore';


function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const user = useUserStore((state) => state.user)

    return (
        <header className={`w-full fixed z-100 border-gray-100 ${user.id ? "bg-white":"bg-black"}`}>
            <nav className="w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[73%] 2xl:w-[55%] mx-auto flex justify-between items-center py-2 text-xs md:text-sm max-md:px-4">
                <div className="flex items-center">
                    <Logo className={`${user.id ? "":"text-gray-100"}`} />
                    
                    <ul className="hidden md:flex items-center pl-8">
                        {navItems.map((ele, idx) => (
                            <li key={idx} className="px-3">
                                <Link to={ele.path} className={`hover:text-global transition-colors ${user.id ? "":"text-gray-100"}`}>
                                    {ele.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="hidden md:flex items-center gap-4">
                    <button className="px-5 py-2 border-r border-gray-200 text-sm font-bold  text-global hover:text-global-hover transition-colors cursor-pointer" onClick={()=>navigate('/accounts/login')}>
                        Log In
                    </button>
                    <Button value='Sign Up' onClick={()=>navigate('/accounts/register')}/>
                </div>

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="md:hidden p-1.5 hover:text-black cursor-pointer"
                >
                    {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </nav>

            {isOpen ? (
                <div className="md:hidden border-t border-gray-100 px-4 pt-3 pb-5 space-y-3 text-xs shadow-md">
                    <ul>
                        {navItems.map((ele, idx) => (
                            <li key={idx}>
                                <Link
                                    to={ele.path}
                                    className="block py-2 hover:text-global transition-colors"
                                    onClick={() => setIsOpen(false)}
                                >
                                    {ele.name}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <hr className="border-gray-100 my-2" />

                    <div className="flex flex-col gap-2 pt-1">
                        <button type='button' className="w-full py-2 text-xs  text-global border border-global cursor-pointer" onClick={()=>navigate('/accounts/login')}>
                            Log In
                        </button>
                        <Button value='Sign Up' onClick={()=>navigate('/accounts/register')}/>
                    </div>
                </div>
            ): "" }
        </header>
    );
}

export default Header