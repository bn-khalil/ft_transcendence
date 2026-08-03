import type React from "react"

export interface ButtonProps{
    value: string,
    className?: string,
    type?: "button" | "submit" | "reset" | undefined
}

export interface SearchOfferProps{
  search: searchQueries,
  onSearch: any
}

export interface ListOfferProps{
  search: searchQueries,
  onSearch: any
}

export interface searchQueries{
    searchKey?: string,
    categories?: string[], 
    jobTypes?: string[], 
    page?: number,
    totalItems?: number,
    userLon: number, 
    userLat: number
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

export interface Page {
    currentPage: number,
    totalPages: number,
    totalItems: number,
    pageSize: number,
    hasNext: boolean,
    hasPrevious: boolean
}
    
export const jobTypes = ["FULL_TIME", "PART_TIME", "REMOTE" ,"INTERNSHIP"];
export const listCategories = ["TECHNOLOGY", "DESIGN", "MARKETING" ,"BUSINESS", "ENGINEERING", "FINANCE"];