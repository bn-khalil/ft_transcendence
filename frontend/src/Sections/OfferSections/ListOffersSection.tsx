import { useEffect, useState } from "react";
import Checkbox from "../../Components/Common/Checkbox"
import FilterSection from "../../Components/Common/FilterSection"
import OfferCard from "../../Components/Common/OfferCard";
import { ListFilter, X } from "lucide-react";
import Pagination from "../../Components/Common/Pagination";
import { offersList } from "../../Services/OfferServices";

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  logoBg: string;
  logoText?: string;
  tags: string[];
  applied: number;
}

const jobsData: Job[] = [
  {
    id: 1,
    title: 'Social Media Assistant',
    company: 'Nomad',
    location: 'Paris, France',
    logoBg: 'bg-emerald-500',
    logoText: 'N',
    tags: ['Full-Time', 'Marketing', 'Design'],
    applied: 5,
  },
  {
    id: 2,
    title: 'Brand Designer',
    company: 'Dropbox',
    location: 'San Fransisco, USA',
    logoBg: 'bg-blue-600',
    logoText: 'DB',
    tags: ['Full-Time', 'Marketing', 'Design'],
    applied: 2,
  },
  {
    id: 3,
    title: 'Interactive Developer',
    company: 'Terraform',
    location: 'Hamburg, Germany',
    logoBg: 'bg-teal-500',
    logoText: 'T',
    tags: ['Full-Time', 'Marketing', 'Design'],
    applied: 8,
  },
  {
    id: 4,
    title: 'Email Marketing',
    company: 'Revolut',
    location: 'Madrid, Spain',
    logoBg: 'bg-black',
    logoText: 'R',
    tags: ['Full-Time', 'Marketing', 'Design'],
    applied: 0,
  },
  {
    id: 5,
    title: 'Lead Engineer',
    company: 'Canva',
    location: 'Ankara, Turkey',
    logoBg: 'bg-teal-400',
    logoText: 'Canva',
    tags: ['Full-Time', 'Marketing', 'Design'],
    applied: 5,
  },
  {
    id: 6,
    title: 'Product Designer',
    company: 'ClassPass',
    location: 'Berlin, Germany',
    logoBg: 'bg-blue-500',
    logoText: 'CP',
    tags: ['Full-Time', 'Marketing', 'Design'],
    applied: 5,
  },
  {
    id: 7,
    title: 'Customer Manager',
    company: 'Pitch',
    location: 'Berlin, Germany',
    logoBg: 'bg-black',
    logoText: 'Pitch',
    tags: ['Full-Time', 'Marketing', 'Design'],
    applied: 5,
  },
];

function ListOffersSection() {
const [isOpen, setIsOpen] = useState(false);

  useEffect(()=>{
    const response = offersList();
    console.log(response);
  },[])

return (
    <section className="w-full grid grid-cols-8 relative mb-10">
        <div className={`${!isOpen ? "max-md:hidden": "max-md:flex"} col-span-1 w-full space-y-9 max-md:absolute max-md:bg-white max-md:shadow-xl max-md:p-3 max-md:w-full max-md:right-0 max-md:top-12 max-md:z-50 flex-col`}>
        <div className="md:hidden flex items-center justify-between pb-2 border-b border-gray-100">
          <span className="font-bold text-gray-900 text-sm">Filters</span>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 text-gray-500 hover:text-black cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
          <FilterSection title="Type of Employment">
              <Checkbox>Full-Time</Checkbox>
              <Checkbox>Part-Time</Checkbox>
              <Checkbox>Remote</Checkbox>
              <Checkbox>Internship</Checkbox>
          </FilterSection>
          <FilterSection title="Categories">
              <Checkbox>Web</Checkbox>
              <Checkbox>Mobile</Checkbox>
              <Checkbox>Design</Checkbox>
              <Checkbox>Desktop</Checkbox>
              <Checkbox>Finance</Checkbox>
          </FilterSection>
        </div>
        <main className="w-full col-span-7 pl-7 max-md:px-4 max-md:col-span-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-black text-lg md:text-2xl font-extrabold">All JObs</h1>
                <span className="text-xs md:text-sm">Showing 75 results</span>
              </div>
                <ListFilter className="md:hidden w-5 h-5 text-black cursor-pointer" onClick={() => setIsOpen(!isOpen)}/>
            </div>
            <div className="w-full mt-5 space-y-4">
                {
                    jobsData.map(offer => (
                        <OfferCard offer={offer}/>
                    ))
                }
            </div>
            <div className="flex justify-center pt-8">
              <Pagination/>
            </div>
        </main>
    </section>
  )
}

export default ListOffersSection