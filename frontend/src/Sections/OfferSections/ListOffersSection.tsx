import Checkbox from "../../Components/Common/Checkbox"
import FilterSection from "../../Components/Common/FilterSection"
import OfferCard from "../../Components/Common/OfferCard";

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
  return (
    <section className="w-full grid grid-cols-8">
        <div className="col-span-1 w-full space-y-9">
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
        <main className="w-full col-span-7 pl-7">
            <div className="">
                <h1 className="text-black text-2xl font-extrabold ">All JObs</h1>
                <span className="text-sm ">Showing 75 results</span>
            </div>
            <div className="w-full mt-5 space-y-4">
                {
                    jobsData.map(offer=>(
                        <OfferCard offer={offer}/>
                    ))
                }
            </div>
        </main>
    </section>
  )
}

export default ListOffersSection