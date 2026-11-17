import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart } from '@tremor/react';
import useCompanyStore from '../AuthPages/Companystore';
import { getCompanyOffers, getCompanyApplications } from '../../network/lib/company';
import { formatLabel } from '../ApplicationPages/CompanyApplicationPage';
import { ArrowRight, Briefcase, Calendar, ListChecks, Users } from 'lucide-react';
import { format } from 'date-fns';

async function fetchAllApplications(companyId) {
  const response = await getCompanyApplications(companyId, { page: 0, size: 100 });
  const content = [...response.data.content];

  for (let page = 1; page < response.data.totalPages; page++) {
    const nextResponse = await getCompanyApplications(companyId, { page, size: 100 });
    content.push(...nextResponse.data.content);
  }

  return { ...response.data, content };
}

export default function CompanyDashboard() {
  const company = useCompanyStore((state) => state.company);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  async function loadDashboard() {
    setData(null);
    setError(false);
    try {
      const [offers, applications] = await Promise.all([
        getCompanyOffers(company.id, { page: 0, size: 4 }),
        fetchAllApplications(company.id),
      ]);
      setData({ offers: offers.data, applications });
    } catch {
      setError(true);
    }
  }

  useEffect(() => { loadDashboard(); }, [company.id]);

  if (error) {
    return (
      <div role="alert" className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-sm text-gray-600">Could not load dashboard data. Please try again.</p>
        <button type="button" onClick={loadDashboard} className="bg-[#FF8C42] px-5 py-2 text-sm font-bold text-white">
          Try again
        </button>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 p-8">
        <span aria-hidden="true" className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-[#FF8C42]" />
        <p className="text-sm text-gray-600">Loading your dashboard...</p>
      </div>
    );
  }

  const { offers, applications } = data;
  const chartData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
    day,
    applicants: applications.content.filter((application) =>
      new Date(application.appliedDate).toLocaleDateString('en-US', { weekday: 'short' }) === day
    ).length,
  }));

  return (
    <div className="w-full space-y-6 p-4 sm:p-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className='mb-2'>
          <h1 className="text-xl sm:text-2xl 2xl:text-3xl font-bold tracking-wider text-slate-900">Welcome back, <span className='text-global'>{company.name}</span> </h1>
          <p className="text-xs mt-1 text-gray-500">Manage your hiring activity from one place.</p>
        </div>
        <nav className="flex flex-wrap gap-3">
          <Link to="/applications" className="border px-4 py-2 text-sm">See Applications</Link>
          <Link to="/company/offers" className="bg-[#6366f1] px-4 py-2 text-sm text-white">Job Listings</Link>
        </nav>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="bg-[#ff8c42] p-6 text-white">
          <p className="text-sm font-semibold tracking-wide flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-white/20 text-white flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </span>
            Total offers
          </p>
          <p className="mt-2 text-3xl font-bold">{offers.totalItems}</p>
        </div>

        <div className=" bg-emerald-500 p-6 text-white">
          <p className="text-sm font-semibold tracking-wide flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-white/20 text-white flex items-center justify-center">
              <ListChecks className="w-4 h-4" />
            </span>
            Applications
          </p>
          <p className="mt-2 text-3xl font-bold">{applications.totalItems}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
        <section className="min-w-0 border border-gray-200 p-4 bg-white">
          <h2 className="text-lg text-black font-bold tracking-wide flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-global/10 text-global flex items-center justify-center">
              <ListChecks className="w-4 h-4" />
            </span>
            Applications By Day
          </h2>
          <p className="mb-6 text-xs text-gray-400">Showing {applications.content.length} of {applications.totalItems} applications.</p>
          <BarChart
            className="h-80 [&_.recharts-bar-rectangle]:fill-orange-500"
            data={chartData}
            index="day"
            categories={['applicants']}
            allowDecimals={false}
            colors={['orange']}
          />
        </section>

        <section className="min-w-0 border border-gray-200 p-4 bg-white">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg text-black font-bold tracking-wide flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-global/10 text-global flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </span>
              Offers Overview
            </h2>
            <Link to="/company/offers" className="text-sm text-[#ff8c42]">View all</Link>
          </div>

          <div className="space-y-3">
            {offers.content.length === 0 && <p className="text-sm text-gray-500">No offers yet.</p>}
            {offers.content.map((offer) => (
              <div key={offer.offerId} className=" pb-3 border border-gray-100 p-2 bg-global/3 ">
                <div className="space-y-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 title={offer.offerTitle} className="text-sm sm:text-base 2xl:text-lg font-bold text-slate-800  transition-colors capitalize">
                        {offer.offerTitle.length > 7 ? `${offer.offerTitle.slice(0, 7)}…` : offer.offerTitle}
                        </h2>
                    </div>
        
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full flex items-center text-global bg-global/10 text-xs 2xl:text-sm font-medium">
                      {formatLabel(offer.jobType) || 'Fulltime'}
                    </span>
                    <div className="inline-flex items-center gap-1.5 text-slate-700 text-xs 2xl:text-sm font-semibold bg-slate-100 px-3 py-1 rounded-md">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        <span>{offer.applications ?? 0}</span>
                        <span className="text-slate-500 font-normal hidden sm:inline">Applicants</span>
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap justify-between items-center gap-x-3 text-xs text-gray-500">
                  
                    <div className=" w-full flex items-center justify-between gap-y-1 gap-x-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Posted: {offer.datePosted ? format(new Date(offer.datePosted), 'dd MMM yyyy') : 'NA'}
                        </span>
                        <ArrowRight className='w-4'/>
                        <span>Due: {offer.dueDate ? format(new Date(offer.dueDate), 'dd MMM yyyy') : 'NA'}</span>
                    </div>

                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
