import Button from "../../Components/Common/Button";


export function IntroSection () {
    return (
        <div className="w-full py-15 bg-black my-10 tracking-widest relative overflow-hidden">
            <div className="absolute hidden lg:block border z-50 border-2 border border-global w-250 h-300 left-1/5 -translate-y-50 translate-x-1/2  bottom -skew-x-30 skew-y-50"></div>

            <div className="md:w-[75%] xl:w-[65%] z-50 2xl:w-[50%] max-md:w-[95%] mx-auto bg-global h-200 relative">
                <div className="absolute w-50 h-50 bg-black -skew-x-50 -left-30"></div>
                <div className="absolute w-50 h-50 bg-black -right-30 -skew-x-50 bottom-0"></div>
                <div className="w-full h-full flex item-center">
                    <div className="flex-1 h-full pl-10 flex flex-col justify-center gap-5">
                        <h1 className="text-6xl text-white font-extrabold tracking-widest">
                            Starting posting <br/> jobs today
                        </h1>
                        <p className="text-white text-lg">Start posting jobs for free</p>
                        <button className="w-fit mt-10 text-global py-3 font-bold text-xl tracking-wider px-4 bg-white">Sing Up For Free</button>
                    </div>
                    <div className="flex-1"></div>
                </div>
            </div>
        </div>
    )
}