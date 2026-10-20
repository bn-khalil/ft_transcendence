//@ts-nocheck
import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { BarChart, Card } from '@tremor/react';
import { getOffersByCompany } from '../../Services/OfferServices';
import { getApplicationsByCompany } from '../../Services/ApplicationServices';

const COLORS = [ 'bg-[#ff8c42]', 'bg-[#0d9488]', 'bg-[#6366f1]',];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CompanyDashboard() {
  const { company } = useOutletContext();
  const [offers, setOffers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const loadAll = async (fetchPage) => {
      const items = [];
      let page = 0;
      let hasNext = true;
      while (hasNext) {
        const { data } = await fetchPage(company.id, { page, size: 100 });
        items.push(...(data.content ?? []));
        hasNext = data.hasNext;
        page += 1;
      }
      return items;
    };
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [offers, applications] = await Promise.all([
          loadAll(getOffersByCompany),
          loadAll(getApplicationsByCompany),
        ]);
        if (!cancelled) {
          setOffers(offers);
          setApplications(applications);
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

  const activeOffers = offers.filter((offer) =>  offer.dueDate && new Date(offer.dueDate) > new Date()).length;
  const stats = [['Total Offers', offers.length],['Active Offers', activeOffers], ['Applications', applications.length], ];

  const chartData = DAYS.map((day) => { const dailyApps = applications.filter((application) => application.appliedDate && new Date(application.appliedDate).toLocaleDateString( 'en-US', { weekday: 'short' } ) === day);
    return { day, applicants:  dailyApps.length, };
  });

  return (
    <div className="max-w-5xl min-h-full space-y-4 sm:space-y-6 p-4 sm:p-6 md:p-8 ">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900"> Company Dashboard </h1>
          <p className="text-xs sm:text-sm text-slate-500"> Manage your hiring activity from one place.</p>

        </div>

        <nav className="flex w-full sm:w-auto gap-2 sm:gap-3 ">

          <Link to="/applications" className="flex-1 sm:flex-none border border-slate-300 bg-white px-3 sm:px-5 py-2 sm:py-3 text-center text-xs sm:text-sm font-semibold text-slate-700 shadow-md transition-all duration-100 hover:scale-105 hover:shadow-xl " > See Applications  </Link>
          <Link to="/company/offers" className="flex-1 sm:flex-none bg-[#6366f1] px-3 sm:px-5 py-2 sm:py-3 text-center text-xs sm:text-sm font-semibold text-white shadow-md transition-all duration-100 hover:scale-105 hover:shadow-xl " > Job Listings  </Link>

        </nav>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-9 sm:gap-6">
        {stats.map(([label, value], index) => (

          <div key={label} className={`${COLORS[index]} p-4 sm:p-6 text-white shadow-md transition-all duration-100 hover:scale-105 hover:shadow-xl `} >

            <p className="text-[10px] sm:text-xs font-semibold uppercase text-white/90 truncate"> {label} </p>
            <p className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-extrabold"> {value} </p>

          </div>

        ))}
      </div>

      <Card className="sm:h-105 shadow-md transition-all duration-100 hover:scale-101 hover:shadow-xl" >

        <h2 className="text-base sm:text-lg font-semibold  mb-10"> Applications by Day </h2>

        <BarChart 
          data={chartData}
          index="day"
          categories={['applicants']}
          colors={['indigo']}
          showLegend={false}
          showTooltip
          showXAxis
          showYAxis
        />
        
      </Card>
    </div>
  );
}