import type React from "react"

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
  offerEndsAt: Date | string;
  offerStartAt: Date;
  offerCategories: string[];
  offerAdditions: string[];
  latitude: number;
  longitude: number;
  offerResponsibilities: string[];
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
  offerEndsAt: Date | string;
  offerCategories: string[];
  offerAdditions: string[];
  latitude: number;
  longitude: number;
  offerResponsibilities: string[];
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
  companyId: string,
  createdAt?: Date,
  interviewDto?: InterviewDto,
  CompanyName?: string,
  CompanyPhoto?: string,
}

export interface ApplicationsList {
  companyName :string,
  companyPhoto :string,
  offerTitle :string,
  appliedDate :Date,
  status : "INIT_REVIEW" | "IN_REVIEW" | "SHORTLISTED" | "INTERVIEW" | "HIRED" | "REJECTED" | undefined,
  offerId :String,
  companyId :String,
  applicationId :String
}

export interface ApplicationsCompany {
  username?: string,
  fullName?: string,
  userPhoto?: string,
  offerTitle :string,
  appliedDate :Date,
  status : "INIT_REVIEW" | "IN_REVIEW" | "SHORTLISTED" | "INTERVIEW" | "HIRED" | "REJECTED" ,
  offerId :String,
  companyId :String,
  applicationId :String
}

export interface OfferList {
  id: string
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
    setOffer: any,
    errors?: BasicInfoErrors,
}

export interface OfferDtailProps {
    offer?: CreateOffer,
    setOffer: any,
    errors?: OfferDtailErrors,
}

export interface BasicInfoErrors {
  offerTitle?: string;
  offerCityName?: string;
  offerEndsAt?: string;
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

import type { FC } from 'react';
import z from "zod"

export type ToastType = 'success' | 'error';

export interface ToastState {
  show: boolean;
  message: string;
  type: ToastType;
}

export interface CompanyData {
  id?: string;
  name?: string;
  description: string;
  logoUrl: string;
  url: string;
  bio: string;
  companyOffers: string;
  companyTeam: string;
  companyContact?: string;
  socialLinks: string[];
  photoUrls: string[];
  industry: string;
  employees: string;
  foundedDate: string;
}

export interface User {
  fullName: string;
  email: string;
  avatar: string;
}

export interface UserObject {
  id: string;
  email: string,
  firstname: string;
  lastname: string;
  image: string;
  number: string;
  date: Date;
  gender: string;
  headline: string;
  location: string;
  about: string;
  isComplete: boolean;
}


export interface SelectOption {
  value: string;
  label: string;
}

export interface SidebarItemProps {
  icon: FC;
  label: string;
  active?: boolean;
  badge?: number;
  onClick?: () => void;
}

export interface SidebarProps {
  user?: User;
  isOpen: boolean;
  onClose: () => void;
}

export interface TopBarProps {
  company: CompanyData | null;
  loading: boolean;
  onOpenSidebar: () => void;
}

export interface SectionHeaderProps {
  title: string;
  subtitle: string;
}

export interface SelectFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}

export interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}

export interface OverviewTabProps {
  data: any;
  onChange: (field: string, value: any) => void;
  onSave: () => void;
  saving: boolean;
  showToast?: (message: string, type?: ToastType) => void;
  hideSaveButton?: boolean;
}

export interface SocialLinksTabProps {
  data: any;
  onChange: (field: string, value: any) => void;
  onSave: () => void;
  hideSaveButton?: boolean;
}

export interface CompanySettingsProps {
  companyId?: string;
  currentUser?: User;
}

export type TabName = 'Overview' | 'Social Links';

export interface Notification {
  id: "notification-uuid",
  recipientId: "receiving-profile-id",
  actorId: "sender-profile-id",
  type: "FOLLOW_REQUEST" | "CONNECTION_ACCEPTED",
  message: string,
  link: string,
  createdAt: Date,
  readAt: Date
}

export interface CompanyDto {
  id:string;
  name: string;
  description?: string;
  logoUrl?: string;
  bio?: string;
  url?: string;
  socialLinks: string[];
  photoUrls: string[];
  industry?: string;
}

export interface CompanySectionProp {
  offer?: Offer,
  company?: CompanyData
}

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  type: string;
  message: string;
  link: string;
  createdAt: string;
  readAt: string | null;
}

export interface SendNotification {
  recipientId: string;
  type: string;
  message: string;
  link?: string;
}

export type Status = "NONE" | "PENDING" | "PENDING_RECEIVED" | "ACCEPTED" | "UNAVAILABLE" | "UNBLOCK" ;

export interface Person {
  id: string;
  firstname: string;
  lastname: string;
  headline: string;
  image: string;
  status: Status;
}

export interface InterviewStageProps{
  onClick?: any,
  setIntervivewDate?: any, 
  setLocation?:any,
  location: string,
  interviewDate?: Date,
  note?: string,
  setNote?: any,
  interview: InterviewDto | undefined,
  errors: any
}

export const isUuid = (value?: string): value is string =>
  z.string().uuid().safeParse(value).success;