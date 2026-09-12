import { Link } from "react-router-dom";
import { CategoryCard } from "../../Components/Common/CategoryCard";
import { ArrowBigRight, ArrowRight } from "lucide-react";

export function CategorySection () {
    return (
        <div className="">
            <div className="flex item-center justify-between">
                <h1 className="text-lg md:text-2xl xl:text-3xl tracking-wider text-black font-extrabold ">Explore by category <span className="text-global">category</span></h1>
                <Link className="cursor-pointer flex items-center gap-3 text-global hover:text-global-hover text-lg font-bold max-md:hidden" to={"find-jobs"}>
                    See Jobs <ArrowRight/>
                </Link>
            </div>
            <div className="grid grid-cols-2 max-md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-15 max-md:mt-10">
                <CategoryCard/>
                <CategoryCard/>
                <CategoryCard/>
                <CategoryCard/>
                <CategoryCard/>
                <CategoryCard/>
                <CategoryCard/>
                <CategoryCard/>
            </div>
        </div>
    )
}