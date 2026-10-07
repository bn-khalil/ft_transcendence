// @ts-nocheck
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { getOffersByCompany } from '../../../Services/OfferServices';

export default function CompanyDashboard() {
  const { company } = useOutletContext();
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    if (company?.id) getOffersByCompany(company.id, { page: 0, size: 50 }).then((r) => setOffers(r.data?.content || []));
  }, [company?.id]);

  const stats = [
    { label: 'Total Offers', val: offers.length, bg: 'bg-[#ff8c42]' },
    { label: 'Active Offers', val: offers.filter((o) => new Date(o.dueDate) > new Date()).length, bg: 'bg-[#0d9488]' },
    { label: 'Job Applied', val: offers.reduce((s, o) => s + (o.applications || 0), 0), bg: 'bg-[#6366f1]' },
  ];

  const chartData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
    const list = offers.filter((o) => new Date(o.datePosted).toLocaleDateString('en-US', { weekday: 'short' }) === day);
    const applicants = list.reduce((s, o) => s + (o.applications || 0), 0);
    return { day, applicants, views: applicants * 2 + list.length * 5 };
  });

  return (
    <div className="w-full min-h-full p-6 md:p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((s) => (
          <div key={s.label} className={`${s.bg} text-white p-6`}>
            <p className="text-xs font-semibold uppercase text-white/90">{s.label}</p>
            <p className="text-4xl font-extrabold mt-2">{s.val}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 p-6">
        <div className="flex justify-between mb-4 text-xs font-semibold text-slate-500 uppercase">
          <span>Job Statistics</span>
          <div className="flex gap-4">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#ff8c42]" /> Views</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#6366f1]" /> Applied</span>
          </div>
        </div>

        <div className="h-64 pointer-events-none select-none">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Bar dataKey="applicants" stackId="a" fill="#6366f1" maxBarSize={32} />
              <Bar dataKey="views" stackId="a" fill="#ff8c42" maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}