import type { BasicIntoProps, CreateOffer } from '../../Services/Types'

import { jobTypes, listCategories } from '../../constants/Filters'
import { DatePicker } from '../../Components/Common/DatePicker';
import { format } from 'date-fns';
import Checkbox from '../../Components/Common/Checkbox';
import { formatLabel } from '../../utils/formatOfferLabel';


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
    
    return (
      <div className="divide-y divide-[var(--hp-line)]">
        <div className="py-5">
          <h2 className="hp-heading text-xl">Basic information</h2>
          <p className="mt-1 text-sm text-[var(--hp-muted)]">This information appears on the public listing.</p>
        </div>
        <div className="grid gap-5 py-5 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="offer-title" className="mb-1.5 block text-sm font-semibold">Job title</label>
            <input
              id="offer-title"
              type="text"
              placeholder="e.g. Frontend engineer"
              maxLength={160}
              value={offer?.offerTitle ?? ""}
              aria-invalid={Boolean(errors?.offerTitle)}
              aria-describedby="offer-title-hint"
              onChange={(event) => setOffer((prev: CreateOffer) => ({ ...prev, offerTitle: event.target.value }))}
              className="hp-input w-full"
            />
            <p id="offer-title-hint" className={`mt-2 text-sm ${errors?.offerTitle ? "text-rose-800" : "text-[var(--hp-muted)]"}`}>{errors?.offerTitle || "Up to 160 characters."}</p>
          </div>
          <div className="min-w-0">
            <label htmlFor="offer-city" className="mb-1.5 block text-sm font-semibold">Job city</label>
            <input
              id="offer-city"
              type="text"
              placeholder="e.g. Casablanca"
              value={offer?.offerCityName ?? ""}
              aria-invalid={Boolean(errors?.offerCityName)}
              aria-describedby={errors?.offerCityName ? "offer-city-error" : undefined}
              onChange={(event) => setOffer((prev: CreateOffer) => ({ ...prev, offerCityName: event.target.value }))}
              className="hp-input w-full"
            />
            {errors?.offerCityName && <p id="offer-city-error" className="mt-2 text-sm text-rose-800">{errors.offerCityName}</p>}
          </div>
        </div>
        <div className="grid gap-6 py-5 sm:grid-cols-2">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold">Application deadline</legend>
            <DatePicker selectedDay={selectedDate} setSelectedDay={selectOfferDate} error={errors?.offerEndsAt} />
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold">Employment type</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {jobTypes.map((type) => (
                <Checkbox key={type} checked={offer?.jobType === type} onChange={handleJobTypeCheck} word={type}>{formatLabel(type)}</Checkbox>
              ))}
            </div>
            {errors?.jobType && <p className="mt-2 text-sm text-rose-800">{errors.jobType}</p>}
          </fieldset>
        </div>
        <fieldset className="min-w-0 py-5">
          <legend className="sr-only">Job categories</legend>
          <h3 aria-hidden="true" className="text-sm font-semibold">Job categories</h3>
          <p className="mb-3 mt-1 text-sm text-[var(--hp-muted)]">Choose all categories that match this role.</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {listCategories.map((category) => (
              <Checkbox checked={categories.includes(category)} onChange={handleCategoryChange} key={category} word={category}>{formatLabel(category)}</Checkbox>
            ))}
          </div>
          {errors?.offerCategories && <p className="mt-2 text-sm text-rose-800">{errors.offerCategories}</p>}
        </fieldset>
      </div>
    );
}

export default BasicInfo;
