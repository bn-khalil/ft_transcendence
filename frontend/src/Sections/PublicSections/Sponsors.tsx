import { FaDribbble, FaFacebook, FaFacebookF, FaInstagram, FaLinkedinIn, FaTwitter } from "react-icons/fa";


export function Sponsors () {
    return (
        <div className="flex items-center justify-between w-full pb-10 md:pb-20 xl:pb-35 lg:pb-30 text-gray-200">
            <FaFacebookF className="text-3xl md:text-4xl lg:text-5xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />
            <FaInstagram className="text-3xl md:text-4xl lg:text-5xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />
            <FaDribbble className="text-3xl md:text-4xl lg:text-5xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />

            <FaLinkedinIn className="text-3xl md:text-4xl lg:text-5xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />

            <FaTwitter className="text-3xl md:text-4xl lg:text-5xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />
        </div>
    )
}

