import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart } from '@tremor/react';
import { useCompany } from './CompanyProvider';
import { getOffersByCompany } from '../../Services/OfferServices';
import { getApplicationsByCompany } from '../../Services/ApplicationServices';

// const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// const formatDate = (value) => value ? new Date(value).toLocaleDateString() : 'No date';

function formatDate(value) {
  
  if (value != null) {
    return new Date(value).toLocaleDateString();
  }
  return 'No date';
}



export default function CompanyDashboard() {
  const { company } = useCompany();
  const [offers, setOffers] = useState({
    content: [],
    totalItems: 0,
  });


  const [applications, setApplications] = useState({
    content: [],
    totalItems: 0,
  });

  // const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   const loadDashboard = async () => {
  //     setLoading(true);
  //     const offersResponse = await getOffersByCompany(company.id, {});
  //     setOffers(offersResponse.data);
  //     const applicationsResponse = await getApplicationsByCompany(company.id, {});
  //     setApplications(applicationsResponse.data);
  //     setLoading(false);
  //   };
  //   loadDashboard();
  // }, [company.id]);

  async function fetchData() {
    const offersResponse = await getOffersByCompany(company.id, {});
    setOffers(offersResponse.data);

    const applicationsResponse = await getApplicationsByCompany(company.id, {});
    setApplications(applicationsResponse.data);
  }

  function loadDashboard() {
    fetchData();
  }

  // useEffect(
  //   function loadDashboard() {
  //     fetchData();
  //   }, [company.id]
  // );

  useEffect(loadDashboard, [company.id]);

  // if (loading) return <div className="p-6">Loading dashboard...</div>;

  // const chartData = DAYS.map((day) => ({
  //   day,
  //   applicants: applications.content.filter((application) =>
  //     application.appliedDate
  //     && new Date(application.appliedDate).toLocaleDateString('en-US', { weekday: 'short' }) === day
  //   ).length,
  // }));

  // let apply_date = application.appliedDate.toLocaleDateString('en-US', { weekday: 'short' });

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
          <span>{offer.jobType}</span>
          <span>{offer.applications} applications</span>
          <span>Due {formatDate(offer.dueDate)}</span>
        </div>
      </div>
    );
  }

  function Offers_front() {
    if (offers.content.length === 0) {
      return <p className="text-sm text-gray-500">No offers yet.</p>;
    }

    return offers.content.slice(0, 4).map(get_Offers);
  }

  return (
    <div className="max-w-5xl space-y-6 p-6">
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
