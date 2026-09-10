// import KineticGrid from "@/components/ui/kinetic-grid";

import LandingPageEffect from "../../Components/Layout/LandingPageEffect";

const LandingPage = () => {
  return (
    <div className="">
      <LandingPageEffect>
        <div className="h-f w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[65%] 2xl:w-[50%] mx-auto text-gray-300 text-sans">
          <div className="">
            <h1 className="text-7xl font-bold">Discover <br/> more that <br/> </h1>
             <span className="text-global text-8xl font-extrabold">1000+ Jobs 

             </span>
            <svg viewBox="0 0 600 40" xmlns="http://www.w3.org/2000/svg" className="w-full h-4">
            <path 
                d="M 5 25 C 100 10, 250 35, 590 12 C 598 11, 600 18, 592 21 C 480 38, 200 45, 8 32 C -1 30, -1 26, 5 25 Z" 
                fill="#f97316" 
            />
            </svg>
          </div>
        </div>
      </LandingPageEffect>
        <div className="h-f w-[75%] max-md:w-[95%] md:w-[75%] xl:w-[65%] 2xl:w-[50%] mx-auto bg-red-500">
          fsd
        </div>
    </div>
  );
};

export default LandingPage;