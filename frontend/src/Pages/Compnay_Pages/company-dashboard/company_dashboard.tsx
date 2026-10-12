//@ts-nocheck
import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { BarChart, Card } from '@tremor/react';
import { getOffersByCompany } from '../../../Services/OfferServices';
import { getApplicationsByCompany } from '../../../Services/ApplicationServices';
import { getInterviewWithApplicationId } from '../../../Services/InterviewService';

const COLORS = ['bg-[#ff8c42]', 'bg-[#0d9488]', 'bg-[#6366f1]', 'bg-[#e11d48]'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CompanyDashboard() {
    
  const { company } = useOutletContext();
  const [offers, setOffers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);




  useEffect(() => {
    const loadDashboard = async () => {
      const offersResponse = await getOffersByCompany(company.id, { page: 0, size: 50 });
      setOffers(offersResponse.data.content);

      const applicationsResponse = await getApplicationsByCompany(company.id, { page: 0, size: 100 });
      const nextApplications = applicationsResponse.data.content;
      setApplications(nextApplications);
      
      const fetchedInterviews = [];
      for (let i = 0; i < nextApplications.length; i++) {
        if (nextApplications[i].applicationId) {
          const interviewRes = await getInterviewWithApplicationId(nextApplications[i].applicationId);
          fetchedInterviews.push(interviewRes.data);
        }
      }
      setInterviews(fetchedInterviews);
    };

    loadDashboard();
  }, [company.id]);







  const activeOffers = offers.filter((o) => o.dueDate && new Date(o.dueDate) > new Date()).length;
  const interviewCount = applications.filter((a) => a.status === 'INTERVIEW').length || interviews.length;
  
  const stats = [['Total Offers', offers.length], ['Active Offers', activeOffers], ['Applications', applications.length], ['Interviews', interviewCount]];
  
  const chartData = DAYS.map((day) => {
    const dailyApps = applications.filter((a) =>
      a.appliedDate && new Date(a.appliedDate).toLocaleDateString('en-US', { weekday: 'short' }) === day);
    return {
      day,
      applicants: dailyApps.length,
      interviews: dailyApps.filter((a) => a.status === 'INTERVIEW').length,
    };
  });

  return (
    <div className="max-w-5xl  min-h-full space-y-4 sm:space-y-6 p-4 sm:p-6 md:p-8">
      



      {/* Mobile-Optimized Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Company Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-500">Manage your hiring activity from one place.</p>
        </div>
        <nav className="flex w-full sm:w-auto gap-2 sm:gap-3">
          <Link to="/applications" className="flex-1 sm:flex-none border border-slate-300 bg-white px-3 sm:px-5 py-2 sm:py-3 text-center text-xs sm:text-sm font-semibold text-slate-700">
            See Applications
          </Link>
          <Link to="/company/offers" className="flex-1 sm:flex-none bg-[#6366f1] px-3 sm:px-5 py-2 sm:py-3 text-center text-xs sm:text-sm font-semibold text-white">
            Job Listings
          </Link>
        </nav>
      </header>





      {/* Mobile-Optimized Stats (2x2 grid on mobile) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {stats.map(([label, value], index) => (
          <div key={label} className={`${COLORS[index]} p-4 sm:p-6 text-white`}>
            <p className="text-[10px] sm:text-xs font-semibold uppercase text-white/90 truncate">{label}</p>
            <p className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>





      <Card className="rounded-none border-slate-200 p-4 sm:p-6 shadow-none">
        <BarChart
          className="h-56 sm:h-64"
          data={chartData}
          index="day"
          categories={['applicants', 'interviews']}
          colors={['indigo', 'rose']}
          stack
          showLegend={false}
          showTooltip={false}
          showXAxis
          showYAxis
        />
      </Card>

      <Card className="rounded-none border-slate-200 p-4 sm:p-6 shadow-none">
        <h2 className="mb-2 sm:mb-4 text-xs font-semibold uppercase text-slate-500">Upcoming Interviews</h2>
        
        {interviews.slice(0, 5).map((interview) => (
          /* Mobile-Optimized List (Vertical stack on mobile, row on desktop) */
          <div key={interview.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 border-b border-slate-100 py-3 text-xs sm:text-sm">
            <b className="text-sm sm:w-1/4 truncate">
              {applications.find((a) => a.applicationId === interview.applicationId)?.username || 'Candidate'}
            </b>
            <span className="text-slate-500 sm:text-slate-900 sm:w-1/4">
              {new Date(interview.interviewDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
            </span>
            <span className="text-slate-500 sm:text-slate-900 sm:w-1/4 truncate">{interview.location}</span>
            <span className="text-[#e11d48] font-medium sm:w-auto">{interview.status}</span>
          </div>
        ))}
        {!interviews.length && <p className="text-sm text-slate-500 mt-2">No interviews scheduled.</p>}
      </Card>
    </div>
  );
}