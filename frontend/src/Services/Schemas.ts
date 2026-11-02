import { z } from "zod";

export const basicInfoSchema = z.object({
  offerTitle: z.string().trim().min(1, 'Job title is required'),
  offerCityName: z.string().trim().min(1, 'Job city is required'),
  jobType: z.string().trim().min(1, 'Please select a job type'),
  offerCategories: z.array(z.string()).min(1, 'Please select at least one category'),
});

export const offerDetailSchema = z.object({
  offerBio: z.string().trim().min(1, 'Job description is required'),
  offerResponsibilities: z.array(z.string()).refine(
    (reqs) => reqs && reqs.length > 0 && reqs[0]?.trim() !== '',
    'Please provide at least one responsibilities'
  ),
  offerRequirements: z.array(z.string()).refine(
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
      .min(8, "Phone number must be at least 8 digits")
      .regex(/^[0-9+\s\-()]+$/, "Please enter a valid phone number"),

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