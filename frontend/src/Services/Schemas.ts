import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";


export const basicInfoSchema = z.object({
  offerTitle: z.string().trim().min(1, 'Job title is required').max(160, 'Maximum 160 characters allowed'),
  offerCityName: z.string().trim().min(1, 'Job city is required'),
  offerEndsAt: z.string().trim().min(1, 'End date is required')
    .refine((value) => !isNaN(new Date(value).getTime()), 'Invalid date')
    .refine((value) => new Date(value).getTime() > Date.now(), 'The end date must be in the future'),
  jobType: z.string().trim().min(1, 'Please select a job type'),
  offerCategories: z.array(z.string()).min(1, 'Please select at least one category'),
});

export const offerDetailSchema = z.object({
  offerBio: z.string().trim().min(1, 'Job description is required').max(500, 'Maximum 500 characters allowed'),
  offerResponsibilities: z.array(z.string().max(500, "Each item must be at most 500 characters")).refine(
    (reqs) => reqs && reqs.length > 0 && reqs[0]?.trim() !== '',
    'Please provide at least one responsibilities'
  ),
  offerAdditions: z.array(z.string().max(500, 'Each nice-to-have must be at most 500 characters')),
  offerRequirements: z.array(z.string().max(500, "Each item must be at most 500 characters")).refine(
    (reqs) => reqs && reqs.length > 0 && reqs[0]?.trim() !== '',
    'Please provide at least one requirement'
  ),
});

export  const applicationSchema = z.object({
    fullName: z
      .string()
      .trim()
      .min(3, "Full name must be at least 3 characters")
      .max(50, "Full name is too long"),

    email: z
      .string()
      .trim()
      .email("Please enter a valid email address"),

    phone: z
      .string()
      .trim()
      .refine((val) => isValidPhoneNumber(val), {
          message: "Please enter a valid phone number with country code (e.g. +1...)",
        }),

    linkedInUrl: z
      .string()
      .trim()
      .url("Please enter a valid LinkedIn URL")
      .or(z.literal("")),

    portfolioUrl: z
      .string()
      .trim()
      .url("Please enter a valid portfolio URL")
      .or(z.literal("")),
      
    githubUrl: z
      .string()
      .trim()
      .url("Please enter a valid GitHub URL")
      .or(z.literal("")),

    additionalInfo: z
      .string()
      .max(500, "Maximum 500 characters allowed"),

    resumeFile: z
      .custom<FileList>()
      .refine((files) => files && files.length > 0, "Resume PDF file is required")
      .refine(
        (files) => files && files[0]?.type === "application/pdf",
        "Only PDF files are allowed"
      )
      .refine(
        (files) => files && files[0]?.size <= 5 * 1024 * 1024,
        "File size must not exceed 5MB"
      ),
  });