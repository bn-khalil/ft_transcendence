import { Briefcase, CalendarClock, CalendarDays, FileText, Info, ListChecks, Sparkles, Tag, Wrench } from 'lucide-react';
import type { Offer } from '../../Services/Types';
import { format } from 'date-fns';
import { formatLabel } from './ListOffersSection';

export interface DetailsOfferSectionProps {
    offer?: Offer,
    className?: string
}

function DetailsOfferSection({offer, className}: DetailsOfferSectionProps) {

    const isClosed = !!offer?.offerEndsAt && new Date(offer.offerEndsAt) < new Date();
    return (
        <section className={`${className || 'w-[75%] md:w-[75%] xl:w-[90%] 2xl:w-[55%] max-md:w-[90%] mx-auto py-12 max-md:py-8'} font-sans text-gray-400`}>
            <div className="grid grid-cols-1 lg:grid-cols-8 gap-5 ">
                <div className="lg:col-span-5 space-y-7 ">
                    <section className="bg-white space-y-3">
                        <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-global/10 text-global flex items-center justify-center">
                            <FileText className="w-4 h-4" />
                        </span>
                        <h2 className="text-base md:text-xl font-bold text-gray-900 tracking-wide">Description</h2>
                        </div>
                        <p className="text-md text-gray-500">
                        {offer?.offerBio || "No description was provided for this role."}
                        </p>
                    </section>

                    {(offer?.offerResponsibilities?.length ?? 0) > 0 && (
                        <>
                            <hr className='text-gray-200'/>
                            <section className="bg-global/5 p-4 space-y-4 ">
                            <div className="flex items-center gap-3">
                                <span className="w-7 h-7 rounded-lg bg-global/10 text-global flex items-center justify-center">
                                    <ListChecks className="w-4 h-4" />
                                </span>
                                <h2 className="text-base md:text-md font-bold text-gray-900 tracking-wide">Responsibilities</h2>
                            </div>
                            <ul className="mt-2 space-y-2 ml-3">
                                {offer?.offerResponsibilities.map((item, index) => (
                                <li key={index} className="text-xs tracking-wider text-slate-500">
                                    - <span className="">{item}</span>
                                </li>
                                ))}
                            </ul>
                            </section>
                        </>
                    )}
                    {(offer?.offerAdditions?.length ?? 0) > 0 && (
                        <>
                            <section className="space-y-4 bg-global/5 p-4">
                            <div className="flex items-center gap-3">
                                <span className="w-7 h-7 rounded-lg bg-global/10 text-global flex items-center justify-center">
                                    <Sparkles className="w-4 h-4" />
                                </span>
                                <h2 className="base md:text-lg font-bold text-gray-800 tracking-wide">Other Skills</h2>
                            </div>
                            <ul className="mt-2 space-y-2 ml-3">
                                {offer?.offerAdditions.map((item, index) => (
                                <li key={index} className=" text-xs tracking-wider text-slate-500">
                                    - <span>{item}</span>
                                </li>
                                ))}
                            </ul>

                            </section>
                        </>
                    )}

                </div>
                <div className="lg:col-span-3 space-y-8  p-5 bg-global/5">
                    <div className="w-full space-y-6 text-slate-800">
                        <section className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 rounded-lg bg-global/10 text-global flex items-center justify-center">
                                        <Info className="w-4 h-4 text-global" />
                                    </span>
                                    <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Job Overview</h2>
                                </div>
                                <span
                                    className={`px-3 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                                        isClosed
                                            ? "text-white bg-rose-400"
                                            : "text-white bg-emerald-400"
                                    }`}
                                >
                                    {isClosed ? "Closed" : "Open"}
                                </span>
                            </div>
                            <div className="space-y-5 text-xs pt-1 ">
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-2 text-slate-500">
                                        <CalendarClock className="w-4 h-4 text-slate-400" /> Apply Before
                                    </span>
                                    <span className=" text-gray-400 text-xs">
                                        {offer?.offerEndsAt ? format(offer.offerEndsAt, 'MMMM d') : 'N/A'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-2 text-slate-500">
                                        <CalendarDays className="w-4 h-4 text-slate-400" /> Posted On
                                    </span>
                                    <span className=" text-gray-400 text-xs">
                                        {offer?.offerStartAt ? format(offer.offerStartAt, 'MMMM d') : 'N/A'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-2 text-slate-500">
                                        <Briefcase className="w-4 h-4 text-slate-400" /> Job Type
                                    </span>                                
                                    <span className="font-bold px-3 text-global py-1 bg-orange-50 rounded">
                                        {offer && formatLabel(offer.jobType)}
                                    </span>
                                </div>
                            </div>
                        </section>
                        <hr className="text-gray-300" />
                        <section className="space-y-2">
                            <div className="flex items-center gap-3">
                                <span className="w-8 h-8 rounded-lg bg-global/10 text-global flex items-center justify-center">
                                    <Tag className="w-4 h-4 text-global" />
                                </span>
                                <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Categories</h2>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {offer?.offerCategories.map((cat, idx) => (
                                    <span key={idx} className="px-3  py-1 max-md:text-[8px] text-emerald-400 text-xs font-semibold rounded-full">
                                        {formatLabel(cat)}
                                    </span>
                                ))}
                            </div>
                        </section>
                        <hr className="text-gray-300" />
                        <section className="space-y-2">
                            <div className="flex items-center gap-3">
                                <span className="w-8 h-8 rounded-lg bg-global/10 text-global flex items-center justify-center">
                                    <Wrench className="w-4 h-4 text-global" />
                                </span>
                                <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Required Skills</h2>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {offer?.offerRequirements.map((skill, idx) => (
                                    <span key={idx} className="px-3 py-1.5 max-md:text-[8px] bg-orange-50 text-global text-xs font-medium rounded-full">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default DetailsOfferSection