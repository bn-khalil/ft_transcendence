export const jobTypes = ["FULL_TIME", "PART_TIME", "REMOTE" ,"INTERNSHIP"];
export const listCategories = ["TECHNOLOGY", "DESIGN", "MARKETING" ,"BUSINESS", "ENGINEERING", "FINANCE", "HEALTHCARE", "DATA_ANALYTICS"];
export const statues = ["IN_REVIEW" , "SHORTLISTED" , "INTERVIEW" , "HIRED" , "REJECTED"];

import {
  Code,
  Palette,
  Megaphone,
  Briefcase,
  Cpu,
  Coins,
  HeartPulse,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

export interface CategoryItem {
  name: string;
  icon: any;
}

export const categoryItems: CategoryItem[] = [
  { name: "TECHNOLOGY", icon: Code },
  { name: "DESIGN", icon: Palette },
  { name: "MARKETING", icon: Megaphone },
  { name: "BUSINESS", icon: Briefcase },
  { name: "ENGINEERING", icon: Cpu },
  { name: "FINANCE", icon: Coins },
  { name: "HEALTHCARE", icon: HeartPulse },
  { name: "DATA_ANALYTICS", icon: BarChart3 },
];