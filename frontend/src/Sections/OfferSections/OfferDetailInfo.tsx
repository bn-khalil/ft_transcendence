import { Bold, Italic, Link2, List, Smile } from 'lucide-react'
import React from 'react'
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
            title: "Job Descriptions",
            desc: "Job titles must be describe one position",
            palaceholder: "Enter job description",
            charSize: offer?.offerBio?.length ?? 0,
            value: offer?.offerBio,
            setValue: handleDescription,
            error: errors?.offerBio,
            
        },
        {
            title: "Requirements",
            desc: "Add Requirements and qualifications for the role to set of candidates to apply",
            palaceholder: "Enter job Requirements",
            charSize: offer?.offerRequirements?.join(',')?.length ?? 0,
            value: offer?.offerRequirements?.join(','),
            setValue: handleRequirements,
            message: "Please separate Requirements by (,)",
            error: errors?.offerRequirements
        },
        {
            title: "Responsibilities",
            desc: "Outline the core responsibilities of the position",
            palaceholder: "Enter job responsibilities",
            charSize: offer?.offerResponsibilities?.join(',')?.length ?? 0,
            value: offer?.offerResponsibilities?.join(','),
            setValue: handleResponsibilities,
            message: "Please separate Requirements by (,)",
            error: errors?.offerResponsibilities
        },
        {
            title: "Nice-To-Haves",
            desc: "Add nice-to-have skills and qualifications for the role to encourage a more diverse set of candidates to apply",
            palaceholder: "Enter job nice-to-haves",
            charSize: offer?.offerAdditions?.join(',')?.length ?? 0,
            value: offer?.offerAdditions?.join(','),
            setValue: handleNiceToHave,
            message: "Please separate Nice-To-Haves by (,)",
            error: errors?.offerAdditions
        },
    ]

  return (
    <>
        <div className='border-b pb-5 border-gray-200 mt-6 mb-7'>
            <h2 className=" font-bold text-gray-700 tracking-wider 2xl:text-lg">Details</h2>
            <p className="text-xs text-gray-400 mt-1 2xl:text-md">Add the description of the job, responsibilities, and nice-to-haves.</p>
        </div>

        <div className="flex flex-col w-full h-full mt4 divide-y divide-gray-200">
            {
                inputFields.map((e)=>
                    <TextArea OfferDetailInfo={e}/>
                )
            }
        
        </div>


    </>
  )
}

export default OfferDetailInfo