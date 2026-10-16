// @ts-nocheck
import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { BarChart, Card } from '@tremor/react';
import { BriefcaseBusiness, CalendarClock, ClipboardList, Trophy } from 'lucide-react';
import { addDays, subDays, format } from 'date-fns';
import { getApplicationsByCompany } from '../../../Services/ApplicationServices';
import { getOffersByCompany } from '../../../Services/OfferServices';

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="border border-slate-200 bg-white p-4 shadow-sm">
      <div className={`flex h-9 w-9 items-center justify-center ${accent}`}>
        <Icon size={18} />
      </div>
      <p className="mt-4 text-xs font-semibold uppercase text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function CompanyDashboard() {
  const { company } = useOutletContext();
  const [offers, setOffers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getOffersByCompany(company.id, { size: 100 }),
      getApplicationsByCompany(company.id, { size: 100 }),
    ]).then(([offers, apps]) => {
      setOffers(offers.data.content);
      setApplications(apps.data.content);
      setLoading(false);
    });
  }, [company.id]);

  const now = new Date();
  const nextWeek = addDays(now, 7);
  const deadline = (offer) => new Date(offer.dueDate || offer.offerEndsAt);

  const active = offers.filter((offer) => deadline(offer) >= now);
  const expiring = active.filter((offer) => deadline(offer) <= nextWeek);
  const hired = applications.filter((app) => (app.status || app.reviewProcess) === 'HIRED');

  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(now, 6 - i);

    return {
      day: format(date, 'EEE'),
      applicants: applications.filter((app) =>
        format(new Date(app.appliedDate), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
      ).length,
    };
  });

  if (loading) return <div className="p-8 text-sm text-slate-500">Loading dashboard…</div>;

  const stats = [
    [BriefcaseBusiness, 'Total jobs', offers.length, 'bg-orange-100 text-orange-600'],
    [CalendarClock, 'Active jobs', active.length, 'bg-teal-100 text-teal-600'],
    [ClipboardList, 'Applications', applications.length, 'bg-indigo-100 text-indigo-600'],
    [CalendarClock, 'Expiring soon', expiring.length, 'bg-amber-100 text-amber-600'],
    [Trophy, 'Hired', hired.length, 'bg-emerald-100 text-emerald-600'],
  ];

  return (
    <div className="min-h-full max-w-6xl space-y-6 p-4 sm:p-6 md:p-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#FF8C42]">{company.name || 'Company'}</p>
          <h1 className="text-2xl font-bold text-slate-900">Hiring dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Track your open roles and candidate pipeline.</p>
        </div>
        <nav className="flex gap-3">
          <Link to="/applications" className="border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700">View applications</Link>
          <Link to="/company/offers" className="bg-[#6366f1] px-4 py-2 text-sm font-semibold text-white">Manage jobs</Link>
        </nav>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map(([icon, label, value, accent]) => (
          <StatCard key={label} icon={icon} label={label} value={value} accent={accent} />
        ))}
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Applications in the last 7 days</h2>
        <p className="mt-1 text-sm text-slate-500">New candidates submitted each day.</p>
        <BarChart className="mt-6 h-64" data={chartData} index="day" categories={['applicants']} colors={['indigo']} showLegend={false} showTooltip showXAxis showYAxis />
      </Card>
    </div>
  );
}
