import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Company {
  "id": string,
  "ownerId": string,
  "name": string,
  "description": string,
  "logoUrl": string,
  "bio": string,
  "url": string,
  "industry": string,
  "employees": string | null,
  "foundedDate": string | null,
  "socialLinks": string[],
  "photoUrls": string[],
  "isComplete": boolean,
  "createdAt": string,
  "updatedAt": string
}

interface CompanyStore {
  company: Company;
  setCompany: (company: Company) => void;
  setCompanyValue: <K extends keyof Company>(key: K, value: Company[K]) => void;
}

const initialCompany: Company = {
  "id": "",
  "ownerId": "",
  "name": "",
  "description": "",
  "logoUrl": "",
  "bio": "",
  "url": "",
  "industry": "",
  "employees": null,
  "foundedDate": null,
  "socialLinks": [],
  "photoUrls": [],
  "isComplete": false,
  "createdAt": "",
  "updatedAt": ""
};

const useCompanyStore = create<CompanyStore>()(
  persist(
    (set) => ({
      company: initialCompany,
      setCompany: (company) => set({ company }),

      setCompanyValue: (key, value) =>
        set((state) => ({
          company: {
            ...state.company,
            [key]: value,
          },
        })),

    }),
    {
      name: "company-storage",
    }
  )
);

export default useCompanyStore;