import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart } from '@tremor/react';
import useCompanyStore from '../AuthPages/Companystore';
import { getCompanyOffers, getCompanyApplications } from '../../network/lib/company';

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  const [offers, setOffers] = useState({
    content: [],
    totalItems: 0,
  });
  
  const [applications, setApplications] = useState({
    content: [],
    totalItems: 0,
  });
  
  async function fetchOffers_Application(){
    setLoading(true);
    setError(false);
    try {
      const [offerResponse, applicationData] = await Promise.all([
        getCompanyOffers(company.id, { page: 0, size: 4 }),
        fetchAllApplications(company.id),
      ]);
      setOffers(offerResponse.data);
      setApplications(applicationData);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(()=> {
    fetchOffers_Application();
    },[company.id]);
  
  function getDayData(day) {
    let applicants = 0;
    
    for (let index = 0; index < applications.content.length; index++) {
      const application = applications.content[index];
      const applicationDay = new Date(application.appliedDate).toLocaleDateString('en-US', { weekday: 'short' });
      if (applicationDay === day) {
        applicants++;
      }
    }
    
    return {
      day: day,
      applicants: applicants,
    };
  }
  
  const chartData = [
    getDayData('Mon'),
    getDayData('Tue'),
    getDayData('Wed'),
    getDayData('Thu'),
    getDayData('Fri'),
    getDayData('Sat'),
    getDayData('Sun'),
  ];

  function get_Offers(offer) {
    return (
      <div key={offer.offerId} className="border-b border-gray-100 pb-3 last:border-0">
        <p className="font-semibold text-gray-800">{offer.offerTitle}</p>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-gray-500">
          <p>{offer.jobType}</p>
          <p>{offer.applications} applications</p>
          {/* <p>Due {formatDate(offer.dueDate)}</p> */}
          <p>{offer.dueDate? new Date(offer.dueDate).toLocaleDateString() : 'No Date' }</p>

        </div>
      </div>
    );
  }

  function Offers_front() {
    if (offers.content.length === 0) {
      return <p className="text-sm text-gray-500">No offers yet.</p>;
    }

    return offers.content.map(get_Offers);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 p-8">
        <span aria-hidden="true" className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-[#FF8C42]" />
        <p className="text-sm text-gray-600">Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-sm text-gray-600">Could not load dashboard data. Please try again.</p>
        <button type="button" onClick={fetchOffers_Application} className="bg-[#FF8C42] px-5 py-2 text-sm font-bold text-white">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 p-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {company.name}</h1>
          <p className="text-sm text-gray-500">Manage your hiring activity from one place.</p>
        </div>
        <nav className="flex flex-wrap gap-3">
          <Link to="/applications" className="border px-4 py-2 text-sm">See Applications</Link>
          <Link to="/company/offers" className="bg-[#6366f1] px-4 py-2 text-sm text-white">Job Listings</Link>
        </nav>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="bg-[#ff8c42] p-6 text-white">
          <p className="text-sm">Total Offers</p>
          <p className="mt-2 text-3xl font-bold">{offers.totalItems}</p>
        </div>

        <div className="bg-[#0d9488] p-6 text-white">
          <p className="text-sm">Applications</p>
          <p className="mt-2 text-3xl font-bold">{applications.totalItems}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
        <section className="border border-gray-200 p-4 shadow-lg">
          <h2 className="text-lg font-semibold">Applications by Day</h2>
          <p className="mb-6 text-sm text-gray-500">Showing {applications.content.length} of {applications.totalItems} applications.</p>
          <BarChart
            data={chartData}
            index="day"
            categories={['applicants']}
            allowDecimals={false}
            colors={['orange']}
          />
        </section>

        <section className="border border-gray-200 p-4 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Offers Overview</h2>
            <Link to="/company/offers" className="text-sm text-[#ff8c42]">View all</Link>
          </div>

          <div className="space-y-3">
            {Offers_front()}
          </div>
        </section>
      </div>
    </div>
  );
}
