import { z } from "zod";

export type ProfileDialog = "about" | "skill" | "education" | "experience";

export interface ProfileFields {
  about?: string;
  name?: string;
  school?: string;
  degree?: string;
  title?: string;
  company?: string;
  contract?: string;
  location?: string;
  from?: string;
  to?: string;
}

type DialogField = [name: keyof ProfileFields, label: string, type?: "date" | "textArea"];

export const profileFields: Record<ProfileDialog, DialogField[]> = {
  about: [["about", "Description", "textArea"]],
  skill: [["name", "Skill"]],
  education: [
    ["school", "School"],
    ["degree", "Degree"],
    ["from", "Start date", "date"],
    ["to", "End date", "date"],
    ["about", "Description", "textArea"],
  ],
  experience: [
    ["title", "Job title"],
    ["company", "Company"],
    ["contract", "Contract"],
    ["location", "Location"],
    ["from", "Start date", "date"],
    ["to", "End date", "date"],
    ["about", "Description", "textArea"],
  ],
};

const text = (label: string) => z.string().trim().min(4, `${label} is required`).max(20, `${label} max reached`);
const description = z.string().trim().min(4, "Description is required").max(150, "Description max reached");
const date = (label: string) => z.string()
  .min(1, `${label} is required`)
  .pipe(z.iso.date({ error: "Choose a valid date with a four-digit year" }))
  .refine((value) => value >= "0001-01-01", { message: "Year must be between 0001 and 9999" })
  .refine((value) => value <= new Date().toISOString().split("T")[0], { message: `${label} cannot be in the future` });

export const profileSchemas: Record<ProfileDialog, z.ZodType<ProfileFields, ProfileFields>> = {
  about: z.object({
    about: z.string().trim().min(10, "About must be at least 10 characters").max(500, "About must be 500 characters or fewer"),
  }),
  skill: z.object({ name: text("Skill") }),
  education: z.object({
    school: text("School"),
    degree: text("Degree"),
    from: date("Start date"),
    to: date("End date"),
    about: description,
  }).refine((data) => data.to >= data.from, { path: ["to"], message: "End date must be on or after the start date" }),
  experience: z.object({
    title: text("Job title"),
    company: text("Company"),
    contract: text("Contract"),
    location: text("Location"),
    from: date("Start date"),
    to: date("End date"),
    about: description,
  }).refine((data) => data.to >= data.from, { path: ["to"], message: "End date must be on or after the start date" }),
};
