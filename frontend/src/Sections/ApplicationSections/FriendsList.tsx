import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HttpStatusCode } from 'axios';
import {
  accept, getFollowers, getFriendShip, getUserProfileWithID, searchUsers, sendReq, unblock, unfollow,
} from '../../network/lib/user';
import useUserStore from '../../Pages/AuthPages/userStore';
import type { Person } from '../../Services/Types';
import { resolveImageUrl } from '../../utils/chatUtils';

const actions = {
  PENDING_RECEIVED: { label: 'Accept', update: accept, status: 'ACCEPTED', primary: true },
  ACCEPTED: { label: 'Unfollow', update: unfollow, status: 'NONE' },
  UNBLOCK: { label: 'Unblock', update: unblock, status: 'ACCEPTED' },
  NONE: { label: 'Connect', update: sendReq, status: 'PENDING', primary: true },
} as const;

async function loadPeople(query: string): Promise<Person[]> {
  if (query) {
    const response = await searchUsers({ val: query });
    if (response.status !== HttpStatusCode.Created) throw new Error('Could not search people.');

    const people: Person[] = response.data;
    return Promise.all(people.map(async (person) => {
      try {
        const relation = await getFriendShip(person.id);
        return { ...person, status: relation.data };
      } catch {
        return { ...person, status: 'NONE' };
      }
    }));
  }

  const response = await getFollowers();
  if (response.status !== HttpStatusCode.Ok) throw new Error('Could not load connections.');

  const ids: string[] = response.data;
  const profiles = await Promise.all(ids.map(async (id) => {
    try {
      const profile = await getUserProfileWithID({ id });
      if (!profile.data?.id) return null;
      const person: Person = { ...profile.data, id, status: 'ACCEPTED' };
      return person;
    } catch {
      return null;
    }
  }));
  return profiles.filter((person) => person !== null);
}

function FriendsList() {
  const [search, setSearch] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [working, setWorking] = useState<string>();
  const [error, setError] = useState('');
  const userId = useUserStore((state) => state.user.id);
  const queryClient = useQueryClient();
  const queryKey = ['people-network', userId, activeSearch];
  const results = useQuery({
    queryKey,
    queryFn: () => loadPeople(activeSearch),
    enabled: Boolean(userId),
    retry: false,
  });
  const people = results.data ?? [];

  function runSearch(query: string) {
    setError('');
    if (query === activeSearch) {
      void results.refetch();
    } else {
      setActiveSearch(query);
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runSearch(search.trim());
  }

  async function updateRelationship(person: Person, action: (typeof actions)[keyof typeof actions]) {
    setWorking(person.id);
    setError('');
    try {
      await action.update(person.id);
      queryClient.setQueryData<Person[]>(queryKey, (current) => current?.map((item) =>
        item.id === person.id ? { ...item, status: action.status } : item
      ));
    } catch {
      setError('Could not update this connection. Try again.');
    } finally {
      setWorking(undefined);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-7 sm:px-8 sm:py-10">
      <header className="space-y-4">
        <h1 className="hp-heading text-3xl sm:text-5xl">Your network</h1>
        <form role="search" aria-label="People" onSubmit={handleSearch} className="flex max-w-xl flex-wrap gap-2">
          <div className="relative min-w-[12rem] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--hp-muted)]" size={16} aria-hidden="true" />
            <input type="search" aria-label="Search people" placeholder="Search by name or title" value={search}
              onChange={(e) => setSearch(e.target.value)} className="hp-input w-full !pl-10" />
          </div>
          <button type="submit" className="hp-primary" disabled={results.isPending}>Search</button>
          {activeSearch && <button type="button" className="hp-secondary" onClick={() => { setSearch(''); runSearch(''); }}>Clear</button>}
        </form>
      </header>

      {error && <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      {results.isPending && <div role="status" className="hp-panel p-5 text-sm text-[var(--hp-muted)]">Loading people…</div>}
      {results.isError && <div role="alert" className="hp-panel flex flex-wrap items-center justify-between gap-3 p-5">
        <p>Could not load people.</p>
        <button type="button" className="hp-secondary" onClick={() => runSearch(activeSearch)}>Try again</button>
      </div>}
      {results.isSuccess && (people.length === 0 ? (
        <div role="status" className="hp-panel p-6 text-center">
          <Users aria-hidden="true" size={23} className="mx-auto mb-3 text-[var(--hp-muted)]" />
          <h2 className="hp-heading text-base">{activeSearch ? 'No matching people' : 'No connections yet'}</h2>
          <p className="mt-2 text-sm text-[var(--hp-muted)]">{activeSearch ? 'Try another name or title.' : 'Search for someone to connect with.'}</p>
        </div>
      ) : (
        <section className="hp-panel overflow-hidden" aria-label={activeSearch ? 'People results' : 'Connections'}>
          <div className="border-b border-[var(--hp-line)] px-4 py-3 text-sm text-[var(--hp-muted)] sm:px-5">
            {people.length} {activeSearch ? 'people found' : people.length === 1 ? 'connection' : 'connections'}
          </div>
          <ul className="divide-y divide-[var(--hp-line)]">
            {people.map((person) => {
              const name = `${person.firstname || ''} ${person.lastname || ''}`.trim() || 'Member';
              const photo = resolveImageUrl(person.image);
              const action = actions[person.status as keyof typeof actions] || actions.NONE;
              return (
                <li key={person.id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
                  <Link to={`/users/${person.id}/profile`} className="group flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[var(--hp-accent-wash)] text-sm font-bold text-[var(--hp-accent-ink)]">
                      {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>}
                    </span>
                    <span className="min-w-0">
                      <span className="block break-words text-sm font-semibold group-hover:underline">{name}</span>
                      {person.headline && <span className="mt-0.5 block break-words text-sm text-[var(--hp-muted)]">{person.headline}</span>}
                    </span>
                  </Link>
                  {person.id !== userId && (
                    person.status === 'PENDING' || person.status === 'UNAVAILABLE' ? (
                      <span className="text-sm text-[var(--hp-muted)]">{person.status === 'PENDING' ? 'Pending' : 'Unavailable'}</span>
                    ) : (
                      <button type="button" disabled={Boolean(working)} onClick={() => updateRelationship(person, action)}
                        className={'primary' in action ? 'hp-primary' : 'hp-secondary'}>
                        {working === person.id ? 'Updating…' : action.label}
                      </button>
                    )
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default FriendsList;
