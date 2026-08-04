
import React, { useEffect, useState } from 'react'
import Button from '../../Components/Common/Button'
import type { Offer } from '../../Services/Types'
import { HttpStatusCode } from 'axios';

function HeroApply() {

    const [offer, setOffer] = useState<Offer>();

    const fetchOfferData = async () =>{
        try
        const response = await ;
        if (response && response.status == HttpStatusCode.Ok)
            setOffer(response.data);
    }

    useEffect(()=>{

    },
    [])

    return (
        <section className='bg-black w-full'>
            <div className="contianer flex items-center justify-between">
                <div className="">
                    
                </div>
                <Button value='Apply'/>
            </div>
        </section>
    )
}

export default HeroApply