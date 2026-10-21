import { Code } from "lucide-react"
import type { ElementType } from "react"
import { formatLabel } from "../../Sections/OfferSections/ListOffersSection"


export function CategoryCard({category, Icon}: {category: string, Icon: ElementType}) {
    return (
        <div className="p-5 border border-gray-200 hover:bg-global/5 stansition-color duration-2">
            <Icon className="w-10 h-10 max-md:w-8 max-md:h-8 text-global"/>
            <h1 className="text-lg max-md:text-sm text-black font-bold tracking-wider mt-5">{formatLabel(category)}</h1>
            <p className="text-sm max-md:text-xs text-gray-400 text-semibold tracking-wider mt-2">Many jobs available</p>
        </div>
    )
}
