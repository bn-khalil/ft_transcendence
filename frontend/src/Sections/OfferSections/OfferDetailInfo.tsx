import TextArea from '../../Components/Common/TextArea'
import type { CreateOffer, OfferDetailInfoProps, OfferDtailProps } from '../../Services/Types'


function OfferDetailInfo({offer, setOffer, errors}:OfferDtailProps) {

    const handleDescription = (description: string) => {
        setOffer((prev: CreateOffer)=>({...prev, offerBio: description}))
    }

    const handleResponsibilities = (res: string) => {
        setOffer((prev: CreateOffer)=>({...prev, offerResponsibilities: res.split(',')}))
    }

    const handleRequirements = (res: string) => {
        setOffer((prev: CreateOffer)=>({...prev, offerRequirements: res.split(',')}))
    }

    const handleNiceToHave = (res: string) => {
        setOffer((prev: CreateOffer)=>({...prev, offerAdditions: res.split(',')}))
    }


    const inputFields: OfferDetailInfoProps[] = [
        {
            title: "Job description",
            desc: "Explain what the role involves and how it contributes to your team.",
            palaceholder: "Enter job description",
            charSize: offer?.offerBio?.length ?? 0,
            value: offer?.offerBio,
            setValue: handleDescription,
            error: errors?.offerBio,
            
        },
        {
            title: "Requirements",
            desc: "List the qualifications candidates need to apply.",
            palaceholder: "Enter job Requirements",
            charSize: offer?.offerRequirements?.join(',')?.length ?? 0,
            value: offer?.offerRequirements?.join(','),
            setValue: handleRequirements,
            message: "Separate each item with a comma.",
            error: errors?.offerRequirements
        },
        {
            title: "Responsibilities",
            desc: "Outline the core responsibilities of the position",
            palaceholder: "Enter job responsibilities",
            charSize: offer?.offerResponsibilities?.join(',')?.length ?? 0,
            value: offer?.offerResponsibilities?.join(','),
            setValue: handleResponsibilities,
            message: "Separate each item with a comma.",
            error: errors?.offerResponsibilities
        },
        {
            title: "Nice-To-Haves",
            desc: "List optional skills or qualifications.",
            palaceholder: "Enter job nice-to-haves",
            charSize: offer?.offerAdditions?.join(',')?.length ?? 0,
            value: offer?.offerAdditions?.join(','),
            setValue: handleNiceToHave,
            message: "Separate each item with a comma.",
            error: errors?.offerAdditions
        },
    ]

  return (
    <>
        <div className="border-b border-[var(--hp-line)] py-5">
            <h2 className="hp-heading text-xl">Details</h2>
            <p className="mt-1 text-sm text-[var(--hp-muted)]">Add the description of the job, responsibilities, and nice-to-haves.</p>
        </div>

        <div className="divide-y divide-[var(--hp-line)]">
            {
                inputFields.map((e, idx)=>
                    <TextArea key={idx} OfferDetailInfo={e}/>
                )
            }
        </div>
    </>
  )
}

export default OfferDetailInfo
