import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart } from '@tremor/react';
import { useCompany } from './CompanyProvider';
import { getOffersByCompany } from '../../Services/OfferServices';
import { getApplicationsByCompany } from '../../Services/ApplicationServices';

const COLORS = ['bg-[#ff8c42]', 'bg-[#0d9488]', 'bg-[#6366f1]'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CompanyDashboard() {
  const { company } = useCompany();
  const [offers, setOffers] = useState({ content: [], totalItems: 0 });
  const [applications, setApplications] = useState({ content: [], totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const offersResponse = await getOffersByCompany(company.id, {});
        const applicationsResponse = await getApplicationsByCompany(company.id, {});
        if (!cancelled) {
          setOffers(offersResponse.data);
          setApplications(applicationsResponse.data);
        }
      } catch {
        if (!cancelled) setError('Could not load your dashboard. Please refresh and try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadDashboard();
    return () => { cancelled = true; };
  }, [company.id]);

  if (loading) return <div className="p-6">Loading dashboard...</div>;
  if (error) return <div role="alert" className="p-6">{error}</div>;

  const activeOffers = offers.content.filter((offer) => offer.dueDate && new Date(offer.dueDate) > new Date()).length;
  const stats = [
    ['Total Offers', offers.totalItems],
    ['Active Offers (shown)', activeOffers],
    ['Applications', applications.totalItems],
  ];

  const chartData = DAYS.map((day) => ({
    day,
    applicants: applications.content.filter((application) =>
      application.appliedDate
      && new Date(application.appliedDate).toLocaleDateString('en-US', { weekday: 'short' }) === day
    ).length,
  }));

  return (
    <div className="max-w-5xl space-y-6 p-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Company Dashboard</h1>
          <p className="text-sm text-gray-500">Manage your hiring activity from one place.</p>
        </div>
        <nav className="flex gap-3">
          <Link to="/applications" className="border px-4 py-2 text-sm">See Applications</Link>
          <Link to="/company/offers" className="bg-[#6366f1] px-4 py-2 text-sm text-white">Job Listings</Link>
        </nav>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value], index) => (
          <div key={label} className={`${COLORS[index]} p-6 text-white`}>
            <p className="text-sm">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <section className="border border-gray-200 p-4">
        <h2 className="text-lg font-semibold">Applications by Day</h2>
        <p className="mb-6 text-sm text-gray-500">Showing {applications.content.length} of {applications.totalItems} applications.</p>
        <BarChart
          className="h-72"
          data={chartData}
          index="day"
          categories={['applicants']}
          colors={['indigo']}
          showLegend={false}
          showTooltip
          showXAxis
          showYAxis
        />
      </section>
    </div>
  );
}
