import type React from "react"
import type { CompanyData } from "../Pages/Compnay_Pages/company-settings/types"

export interface ButtonProps{
    value: string,
    className?: string,
    type?: "button" | "submit" | "reset" | undefined,
    onClick?:()=>void
}

export interface SearchOfferProps{
  search: searchQueries,
  onSearch: any
}

export interface ListOfferProps{
  search: searchQueries,
  onSearch: any,
  onOpen: any,
  setOffer: any
}

export interface searchQueries{
    searchKey?: string,
    categories?: string[], 
    jobTypes?: string[], 
    page?: number,
    size?: number,
    totalItems?: number,
    userLon?: number, 
    userLat?: number
}

export interface FilterSectionType{
    title: string,
    defaultOpen?: boolean,
    children: React.ReactNode
}

export interface OfferDto {
  id: string;
  offerTitle: string;
  offerBio: string;
  offerJobType: string;
  offerCityName: string;
  offerEndsAt: Date;
  offerCategories: string[];
  companyName: string,
  companyLogo: string,
  applicationsCount: number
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
  companyId: string;
}

export interface OfferCardProps{
  onClick: any,
  offer:OfferDto
}

export interface CreateOffer {
  offerTitle: string;
  offerBio: string;
  jobType: string;
  offerCityName: string;
  offerEndsAt: Date;
  offerCategories: string[];
  offerAdditions: string[];
  latitude: number;
  longitude: number;
  offerResponsibilities: string;
  offerRequirements: string[];
  companyId: string;
}

export interface Page {
    currentPage: number,
    totalPages: number,
    totalItems: number,
    pageSize: number,
    hasNext: boolean,
    hasPrevious: boolean
}

export interface City {
  name: string,
  label: string,
  lat: number,
  lon: number
}

export interface AppaySectionProps {
  close: boolean,
  onClose?: ()=>void,
  offer?: Offer,
  company?: CompanyData
}

export interface Application {
  id?: string,
  offerId: string,
  userId: string,
  reviewProcess: "INIT_REVIEW" | "IN_REVIEW" | "SHORTLISTED" | "INTERVIEW" | "HIRED" | "REJECTED" | undefined,
  applicationEmail: string,
  applicationPhone: string,
  applicationUrls: string[],
  description: string,
  fullName: string,
  isInReview: boolean,
  isInShortList: boolean,
  isInInterview: boolean,
  isRejected: boolean,
  isHired: boolean,
  companyId: string
}

export interface ApplicationsList {
  companyName :string,
  companyPhoto :string,
  offerTitle :string,
  appliedDate :Date,
  status : "INIT_REVIEW" | "IN_REVIEW" | "SHORTLISTED" | "INTERVIEW" | "HIRED" | "REJECTED" | undefined,
  offerId :String,
  companyId :String,
  applicationI :String
}

export interface ApplicationsCompany {
  username :string,
  userPhoto :string,
  offerTitle :string,
  appliedDate :Date,
  status : "INIT_REVIEW" | "IN_REVIEW" | "SHORTLISTED" | "INTERVIEW" | "HIRED" | "REJECTED" | undefined,
  offerId :String,
  companyId :String,
  applicationId :String
}

export interface OfferList {
  offerTitle: string,
  datePosted: Date,
  dueDate: Date,
  jobType: string,
  applications: number,
  offerId: string
}

export interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  linkedInUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  resumeFile?: string;
}
export interface OfferDetailInfoProps{
    title:string,
    desc: string,
    value?: string,
    onChange?: any,
    palaceholder: string,
    charSize?: number,
    setValue?: any,
    message?: string,
    error?: string,
    offerEndsAt?: Date
}

export interface BasicIntoProps {
    offer?: CreateOffer,
    // handleJobTypesChange:any,
    setOffer: any,
    errors?: BasicInfoErrors,
}

export interface OfferDtailProps {
    offer?: CreateOffer,
    // handleJobTypesChange:any,
    setOffer: any,
    errors?: OfferDtailErrors,
}

export interface BasicInfoErrors {
  offerTitle?: string;
  offerCityName?: string;
  jobType?: string;
  offerCategories?: string;
}

export interface OfferDtailErrors {
  offerBio?: string;
  offerRequirements?: string;
  offerResponsibilities?: string;
  offerAdditions?: string;
}

export interface MessageProps {
  type: 'success' | 'error';
  message: string;
  isOpen: boolean;
  title: string;
}

export interface InterviewDto {
  id?: string,
  applicationId?: string,
  interviewDate?: string,
  location?: string,
  notes?: string,
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED"
}