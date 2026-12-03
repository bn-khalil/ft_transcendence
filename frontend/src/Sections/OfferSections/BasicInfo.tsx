import type { BasicIntoProps, CreateOffer } from '../../Services/Types'

import { jobTypes, listCategories } from '../../constants/Filters'
import { DatePicker } from '../../Components/Common/DatePicker';
import { format } from 'date-fns';
import Checkbox from '../../Components/Common/Checkbox';
import { formatLabel } from './ListOffersSection';


function BasicInfo({offer, setOffer, errors}:BasicIntoProps) {

    const categories = offer?.offerCategories ?? [];

    const handleJobTypeCheck = (jobType: string) => {
        setOffer((prev: CreateOffer) => ({
            ...prev,
            jobType: prev?.jobType === jobType ? '' : jobType
        }));
    };

    const handleCategoryChange = (category: string) => {
        const updated = categories.includes(category)
            ? categories.filter((item) => item !== category)
            : [...categories, category];
        setOffer((prev: CreateOffer) => ({ ...prev, offerCategories: updated }));
    };

    const selectOfferDate = (date?: Date) => {
        if (!date)
            return;
        const formattedDay: string = format(date, "yyyy-MM-dd 23:59:59");
        setOffer((prev: CreateOffer)=>({...prev, offerEndsAt: formattedDay}))
    }

    const selectedDate = (() => {
        if (!offer?.offerEndsAt) return undefined;
        const parsed = offer.offerEndsAt instanceof Date
            ? offer.offerEndsAt
            : new Date(String(offer.offerEndsAt).replace(" ", "T"));
        return Number.isNaN(parsed.getTime()) ? undefined : parsed;
    })();
    
    return(
            <>
                <div className='border-b pb-5 border-gray-200 mt-6 mb-7'>
                    <h2 className=" font-bold text-gray-700 tracking-wider">Basic Information</h2>
                    <p className="text-xs text-gray-400 mt-1">This information will be displayed publicly</p>
                </div>

                <div className=" w-full h-full mt-6 space-y-15">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start border-b pb-5 border-gray-200">
                        <div className="">
                            <h3 className="text-sm font-bold text-gray-700 tracking-wider">Job Title</h3>
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                Job titles must describe one position
                            </p>
                        </div>
                        <div className=" space-y-1.5">
                            <input
                                type="text"
                                placeholder="e.g. Job title"
                                maxLength={160}
                                value={offer?.offerTitle ?? ""}
                                onChange={(e) => setOffer((prev: CreateOffer) => ({ ...prev, offerTitle: e.target.value }))}
                                className={`w-[50%] px-3.5 py-2.5 border rounded-xs text-sm text-gray-700 placeholder-gray-400 focus:outline-none ${
                                    errors?.offerTitle ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-global'
                                }`}
                            />
                            {errors?.offerTitle ? (
                                <p className="text-xs text-red-400 ">{errors.offerTitle}</p>
                            ) : (
                                <p className="text-xs text-gray-400">Maximum 160 characters</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start border-b pb-5 border-gray-200">
                        <div className="">
                            <h3 className="text-sm font-bold text-gray-700 tracking-wider">Job City</h3>
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                Must enter job city or position
                            </p>
                        </div>
                        <div className=" space-y-1.5">
                            <input
                                type="text"
                                placeholder="e.g Job City"
                                value={offer?.offerCityName ?? ""}
                                onChange={(e) => setOffer((prev: CreateOffer) => ({ ...prev, offerCityName: e.target.value }))}
                                className={`w-[50%] px-3.5 py-2.5 border rounded-xs text-sm text-gray-700 placeholder-gray-400 focus:outline-none ${
                                    errors?.offerCityName ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-global'
                                }`}
                            />
                            {errors?.offerCityName ? (
                                <p className="text-xs text-red-400">{errors.offerCityName}</p>
                            ) : (
                                <p className="text-xs text-gray-400">At least 80 characters</p>
                            )}
                        </div>
                    </div>


                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0  border-b border-gray-200 items-start pb-10">
                        <div className=''>
                            <h3 className="text-sm font-bold text-gray-700 tracking-wider">Offer Ended At</h3>
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                You can select offer end date
                            </p>
                        </div>
                        <div className="space-y-2">
                        <DatePicker selectedDay={selectedDate} setSelectedDay={selectOfferDate} error={errors?.offerEndsAt}/>                        </div>
                    </div>


                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start border-b pb-5 border-gray-200">
                        <div>
                            <h3 className="text-sm font-bold text-gray-700 tracking-wider">Type of Employment</h3>
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                You can select multiple types of employment
                            </p>
                        </div>
                        
                        <div className="space-y-2 pt-1">
                            <div className={`space-y-4 ${errors?.jobType ? 'p-2 rounded-xs' : ''}`}>
                                {jobTypes.map((type) => (
                                    <Checkbox
                                        key={type}
                                        checked={offer?.jobType === type}
                                        onChange={handleJobTypeCheck}
                                        word={type}
                                    >
                                        {formatLabel(type)}
                                    </Checkbox>
                                ))}
                            </div>
                            {errors?.jobType && (
                                <p className="text-xs text-red-400 ">{errors.jobType}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start pb-10">
                        <div className=''>
                            <h3 className="text-sm font-bold text-gray-700 tracking-wider">Categories</h3>
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                You can select multiple job categories
                            </p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-700 block">
                                Select Job Categories
                            </label>
                            <div className={`space-y-4 pt-1 ${errors?.offerCategories ? 'p-2 rounded-xs' : ''}`}>
                                {listCategories.map((category) => (
                                    <Checkbox
                                        checked={offer?.offerCategories?.includes(category)}
                                        onChange={handleCategoryChange}
                                        key={category}
                                        word={category}
                                    >
                                        {formatLabel(category)}
                                    </Checkbox>
                                ))}
                            </div>
                            {errors?.offerCategories && (
                                <p className="text-xs text-red-400">{errors.offerCategories}</p>
                            )}
                        </div>
                    </div>

                </div>
            </>
    )
}

export default BasicInfo