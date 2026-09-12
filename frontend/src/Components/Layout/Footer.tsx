import { FaFacebookF, FaInstagram, FaDribbble, FaLinkedinIn, FaTwitter } from 'react-icons/fa';
import Logo from '../Common/Logo';
import Button from '../Common/Button';

const Footer = () => {
    return (
        <footer className="bg-black w-full pt-16 pb-12 max-md:pt-8 max-md:pb-6 relative overflow-hidden">

            <div className="w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[73%] 2xl:w-[55%] mx-auto max-md:px-4">
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-16 max-md:pb-8">
                    <div className="lg:col-span-4 space-y-6">
                    	<Logo className='text-white'/>
                        <p className="text-gray-400 max-md:text-sm">
                            Great platform for the job seeker that passionate about startups. Find your dream job easier.
                        </p>
                    </div>

                    <div className="lg:col-span-2">
                        <h4 className="text-white font-bold text-lg max-md:text-md mb-5">About</h4>
                        <ul className="space-y-3.5 text-gray-400  text-sm max-md:text-xs">
                            <li><a href="#" className="hover:text-white transition-colors">Companies</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Advice</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                        </ul>
                    </div>

                    <div className="lg:col-span-2">
                        <h4 className="text-white font-bold text-lg max-md:text-md mb-5">Resources</h4>
                        <ul className="space-y-3.5 text-gray-400  text-sm max-md:text-xs">
                            <li><a href="#" className="hover:text-white transition-colors">Help Docs</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Guide</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Updates</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                        </ul>
                    </div>

                    <div className="lg:col-span-4 space-y-4">
                        <h4 className="text-white font-bold text-lg">Get job notifications</h4>
                        <p className="text-gray-400 text-sm max-md:text-xs">
                            The latest job news, articles, sent to your inbox weekly.
                        </p>
                        <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-2 pt-2">
                            <input
                                type="email"
                                placeholder="Email Address"
                                className="w-full bg-white text-gray-900 px-4 py-3 text-sm max-md:text-xs focus:outline-none placeholder-gray-400"
                            />
							<Button value='Subscribe' className='text-white font-semibold text-sm max-md:text-xs px-6 py-3 transition-colors'/>
                        </form>
                    </div>

                </div>

                {/* --- Horizontal Divider --- */}
                <div className="border-t border-gray-800/80 my-8 max-md:my-6" />

                {/* --- Bottom Bar --- */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-sm max-md:text-xs text-gray-500">
                    <p>2026 @ HirePath. All rights reserved.</p>

                    {/* Social Icons */}
                    <div className="flex items-center gap-3">
                        <a href="#" className="w-9 h-9 rounded-full bg-[#202430] hover:bg-gray-700 text-gray-300 hover:text-white flex items-center justify-center transition-colors">
                            <FaFacebookF className="w-4 h-4" />
                        </a>
                        <a href="#" className="w-9 h-9 rounded-full bg-[#202430] hover:bg-gray-700 text-gray-300 hover:text-white flex items-center justify-center transition-colors">
                            <FaInstagram className="w-4 h-4" />
                        </a>
                        <a href="#" className="w-9 h-9 rounded-full bg-[#202430] hover:bg-gray-700 text-gray-300 hover:text-white flex items-center justify-center transition-colors">
                            <FaDribbble className="w-4 h-4" />
                        </a>
                        <a href="#" className="w-9 h-9 rounded-full bg-[#202430] hover:bg-gray-700 text-gray-300 hover:text-white flex items-center justify-center transition-colors">
                            <FaLinkedinIn className="w-4 h-4" />
                        </a>
                        <a href="#" className="w-9 h-9 rounded-full bg-[#202430] hover:bg-gray-700 text-gray-300 hover:text-white flex items-center justify-center transition-colors">
                            <FaTwitter className="w-4 h-4" />
                        </a>
                    </div>
                </div>

            </div>
        </footer>
    );
};

export default Footer;