import { FaDribbble, FaFacebook, FaFacebookF, FaInstagram, FaLinkedinIn, FaTwitter } from "react-icons/fa";


export function Sponsors () {
    return (
        <div className="flex items-center justify-between w-full xl:pb-40 pt-10 text-gray-200">
            <FaFacebookF className="text-2xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />
            <FaInstagram className="text-2xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />
            <FaDribbble className="text-2xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />

            <FaLinkedinIn className="text-2xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />

            <FaTwitter className="text-2xl xl:text-7xl hover:text-global/50 transition-colors cursor-pointer" />
        </div>
    )
}

