export const jobTypes = ["FULL_TIME", "PART_TIME", "REMOTE" ,"INTERNSHIP"];
export const listCategories = ["TECHNOLOGY", "DESIGN", "MARKETING" ,"BUSINESS", "ENGINEERING", "FINANCE", "HEALTHCARE", "DATA_ANALYTICS"];
export const statues = ["IN_REVIEW" , "SHORTLISTED" , "INTERVIEW" , "HIRED" , "REJECTED"];

import {
  type LucideIcon,
  Code,
  Palette,
  Megaphone,
  Briefcase,
  Cpu,
  Coins,
  HeartPulse,
  BarChart3,
} from "lucide-react";

export interface CategoryItem {
  name: string;
  icon: LucideIcon;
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