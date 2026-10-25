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