import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getFollowers, getUserProfileWithID } from "../../network/lib/user";
import { HttpStatusCode } from "axios";
import { BACK_URL } from "../../Pages/AuthPages/global";

interface Person {
  id: string;
  firstname: string;
  lastname: string;
  headline: string;
  image: string;
}

function CompanyFollowersPage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [search, setSearch] = useState("");

  const getAllFollowers = async () => {
    try {
      const response = await getFollowers()
      if (response && response.status == HttpStatusCode.Ok){
          const profiles = await Promise.all(
            response.data.map(async (id: string) => {
              try {
                const res = await getUserProfileWithID({ id });
                if (!res.data?.id) return null;
                return { ...res.data, id };
              } catch (error) {
                return null;
              }
            })
          );
        setPeople(profiles.filter(Boolean));
        }
    } catch (error) {}
  }
  useEffect (()=>{
    getAllFollowers();
  },[])

  const filtered = people.filter((p) =>
    `${p.firstname} ${p.lastname} ${p.headline}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="w-full md:w-[70%] xl:w-[70%] mx-auto p-4 md:p-8 space-y-6 pb-10 ">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900">Campany Network</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {people.length} followers
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or title"
            className="w-full bg-white border border-slate-200  pl-9 pr-3 py-2.5 text-sm outline-none focus:border-global transition-colors"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg py-16 flex flex-col items-center gap-3 text-center">
          <span className="h-12 w-12 rounded-lg bg-global/5 text-global flex items-center justify-center">
            <Users className="w-6 h-6" />
          </span>
          <p className="text-sm text-gray-400 font-medium">
            {search ? "No one matches your search" : "No people yet"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className=" border bg-white border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-50 cursor-pointer transition-shadow"
            >
              <div className="flex items-center gap-3 min-w-0">
                {p.image ? (
                  <img
                    src={!p.image ? '../../../public/profile.jpeg' : `${BACK_URL}/public/${p.image}`}
                    className="h-12 w-12 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <span className="h-12 w-12 rounded-full bg-global/14 text-global font-bold flex items-center justify-center shrink-0">
                    {p.firstname?.charAt(0).toUpperCase()}
                    {p.lastname?.charAt(0).toUpperCase()}
                  </span>
                )}

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {p.firstname} {p.lastname}
                  </h3>
                  <p className="text-xs text-gray-400 truncate">{p.headline}</p>
                </div>
              </div>

              <div className="flex gap-2 w-full sm:w-auto shrink-0">
                <Link
                  to={`/users/${p.id}`}
                  className="flex-1 text-center px-3 py-2 border border-slate-200 text-slate-600 hover:border-global hover:text-global font-semibold text-xs transition-colors"
                >
                  View profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CompanyFollowersPage;