import type React from "react"

export interface ButtonProps{
    value: string,
    className?: string
}

export interface FilterSectionType{
    title: string,
    defaultOpen?: boolean,
    children: React.ReactNode
}


export interface Offer {
  id: string;
  offerTitle: string;
  offerBio: string;
  jobType: string;
  offerCityName: string;
  offerEndsAt: Date;
  offerCategories: string[];
  offerAdditions: string[];
  latitude: number;
  longitude: number;
  offerResponsibilities?: string[];
  offerRequirements: string[];
  companyId?: string;
}