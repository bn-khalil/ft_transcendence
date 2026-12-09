import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getFollowers, getUserProfileWithID } from '../../network/lib/user';
import { resolveImageUrl } from '../../utils/chatUtils';
import { HttpStatusCode } from 'axios';
import useCompanyStore from '../../Pages/AuthPages/Companystore';

interface Person {
  id: string;
  firstname: string;
  lastname: string;
  headline: string;
  image: string;
}

async function loadFollowers(): Promise<Person[]> {
  const response = await getFollowers();
  if (response.status !== HttpStatusCode.Ok) throw new Error('Could not load followers.');

  const ids: string[] = response.data;
  const profiles = await Promise.all(ids.map(async (id) => {
    try {
      const profile = await getUserProfileWithID({ id });
      return profile.data?.id ? { ...profile.data, id } : null;
    } catch {
      return null;
    }
  }));
  return profiles.filter((person) => person !== null);
}

export default function CompanyFollowersPage() {
  const [search, setSearch] = useState('');
  const companyId = useCompanyStore((state) => state.company.id);
  const followers = useQuery({
    queryKey: ['company-followers', companyId],
    queryFn: loadFollowers,
    enabled: Boolean(companyId),
    retry: false,
  });
  const people = followers.data ?? [];
  const query = search.trim().toLowerCase();
  const visiblePeople = people.filter(({ firstname, lastname, headline }) =>
    `${firstname} ${lastname} ${headline}`.toLowerCase().includes(query)
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-7 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="hp-heading text-3xl sm:text-5xl">Company followers</h1>
          {followers.isSuccess && <p className="mt-2 text-sm text-[var(--hp-muted)]">{people.length} {people.length === 1 ? 'follower' : 'followers'}</p>}
        </div>
        <div className="relative w-full sm:w-72">
          <Search aria-hidden="true" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--hp-muted)]" />
          <input type="search" aria-label="Search followers" placeholder="Search by name or title" value={search}
            onChange={(e) => setSearch(e.target.value)} className="hp-input w-full !pl-10" />
        </div>
      </header>

      {followers.isPending && <div role="status" className="hp-panel p-5 text-sm text-[var(--hp-muted)]">Loading followers…</div>}
      {followers.isError && <div role="alert" className="hp-panel flex flex-wrap items-center justify-between gap-3 p-5">
        <p>Could not load followers.</p><button type="button" onClick={() => followers.refetch()} className="hp-secondary">Try again</button>
      </div>}
      {followers.isSuccess && (visiblePeople.length === 0 ? (
        <div role="status" className="hp-panel p-6 text-center">
          <Users aria-hidden="true" size={23} className="mx-auto mb-3 text-[var(--hp-muted)]" />
          <h2 className="hp-heading text-base">{query ? 'No matching followers' : 'No followers yet'}</h2>
          {query && <p className="mt-2 text-sm text-[var(--hp-muted)]">Try another name or title.</p>}
        </div>
      ) : (
        <ul className="hp-panel divide-y divide-[var(--hp-line)] overflow-hidden">
          {visiblePeople.map((person) => {
            const photo = resolveImageUrl(person.image);
            const name = `${person.firstname || ''} ${person.lastname || ''}`.trim() || 'Follower';
            return (
              <li key={person.id}>
                <Link to={`/users/${person.id}`} className="group flex min-h-18 items-center gap-3 px-4 py-3 hover:bg-[var(--hp-canvas)] sm:px-5">
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[var(--hp-accent-wash)] text-sm font-bold text-[var(--hp-accent-ink)]">
                    {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="break-words text-sm font-semibold group-hover:underline">{name}</h2>
                    {person.headline && <p className="mt-1 break-words text-sm text-[var(--hp-muted)]">{person.headline}</p>}
                  </div>
                  <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-[var(--hp-accent-ink)]" />
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
