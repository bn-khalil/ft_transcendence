import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getCompanyById } from '../../network/lib/company';
import { CompanyProfileView } from './CompanyProfile';
import useUserStore from '../AuthPages/userStore';

export default function PublicCompanyProfile() {
  const { companyId } = useParams();
  const role = useUserStore((state) => state.user.role);
  const profile = useQuery({
    queryKey: ['company-profile', companyId],
    queryFn: async () => {
      const { data } = await getCompanyById(companyId);
      if (!data?.id) throw new Error('Company profile unavailable.');
      return data;
    },
    retry: false,
  });

  if (profile.isPending) return <div role="status" className="mx-auto max-w-6xl space-y-3 px-4 py-7 sm:px-8">
    <span className="sr-only">Loading company profile</span>
    <div aria-hidden="true" className="hp-skeleton h-44" />
    <div aria-hidden="true" className="hp-skeleton h-14 w-2/3" />
  </div>;

  if (!profile.data) return <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8">
    <div className="hp-panel p-5">
      <h1 className="hp-heading text-2xl">Company profile unavailable</h1>
      <p role="alert" className="mt-2 text-sm text-[var(--hp-muted)]">We couldn’t load this company profile.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => void profile.refetch()} disabled={profile.isFetching} className="hp-primary">{profile.isFetching ? 'Trying again…' : 'Try again'}</button>
        <Link to="/companies" className="hp-secondary"><ArrowLeft size={16} aria-hidden="true" /> Browse companies</Link>
      </div>
    </div>
  </div>;

  return <CompanyProfileView company={profile.data} viewer={role === "USER" ? "candidate" : "visitor"} />;
}
