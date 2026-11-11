import { Link } from "react-router";
import dashboard from "../../assets/dashboard.png"

export function IntroSection () {
    return (
        <div className="w-full py-15 bg-black my-10 tracking-widest relative overflow-hidden">
            <div className="absolute hidden lg:block z-50  border border-global w-250 h-300 left-1/5 -translate-y-50 translate-x-1/2  bottom -skew-x-30 skew-y-50"></div>

            <div className="max-md:w-[95%] md:w-[75%] xl:w-[73%] 2xl:w-[55%] mx-auto bg-global max-lg:text-center h-full xl:h-150 2xl:h-160 relative z-50">
                <div className="absolute z-40  w-30 h-30 xl:w-50 xl:h-50 bg-black -skew-x-50 -left-30"></div>
                <div className="absolute z-40 w-30 h-30 xl:w-50 xl:h-50 bg-black -right-30 -skew-x-50 bottom-0"></div>

                <div className="w-full -z-50  h-full flex item-center max-lg:py-10 pl-10">
                    <div className="flex-1 w-full h-fullpl-10 flex flex-col justify-center max-lg:items-center max-lg:text-center gap-5">
                        <h1 className="text-3xl lg:text-4xl xl:text-5xl text-white font-extrabold tracking-widest">
                            Starting <br/> posting jobs today
                        </h1>
                        <p className="text-white text-sm lg:text-lg">Start posting jobs for free</p>
                        <Link to={"/accounts/login"}  className="w-fit mt-2 xl:mt-5 text-global py-3 font-bold text-md lg:text-lg tracking-wider px-4 bg-white">Sing Up For Free</Link>
                    </div>

                    <div className="flex-1 max-lg:hidden w-full h-full ">
                        <img src={dashboard} className="w-full h-full object-cover z-50" />
                    </div>
                </div>
            </div>
        </div>
    )
}