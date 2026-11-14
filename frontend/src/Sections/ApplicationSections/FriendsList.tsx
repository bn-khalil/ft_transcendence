import { useState } from "react";
import { Check, Clock, Search, UserPlus2Icon, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { axiosClient } from "../../network/apiClient"; // your real path
import { getFriendShip, searchUsers } from "../../network/lib/user";
import { HttpStatusCode } from "axios";
import { BACK_URL } from "../../Pages/AuthPages/global";

type Status = "NONE" | "PENDING" | "PENDING_RECEIVED" | "ACCEPTED" | "UNAVAILABLE" | "UNBLOCK" ;

interface Person {
  id: string;
  firstname: string;
  lastname: string;
  headline: string;
  image: string;
  status: Status;
}

function FriendsList() {
  const [people, setPeople] = useState<Person[]>([]);
  const [search, setSearch] = useState("");

  // useEffect (()=>{
  //   const getAllFollowers = async () => {
  //     try {
  //       const response = await getAllFollowers()
  //       if (response && response.status == HttpStatusCode.Ok)
  //           setPeople(response.data);
  //     } catch (error) {}
  //   }
  //   getAllFollowers();
  // },[])

  const handleUserSearch = async (e: any) => {
    e.preventDefault();
    if (!search)
      return;
    try {
      const response = await searchUsers({ val: search });
      if (response && response.status == HttpStatusCode.Created) {
        const withStatus = await Promise.all(
          response.data.map(async (u: any) => {
            try {
              const res = await getFriendShip(u.id);
              return { ...u, status: res.data };
            } catch (error) {
              return { ...u, status: "NONE" };
            }
          })
        );
        setPeople(withStatus);
      }
    } catch (error) {}
  };

  const setStatus = (id: string, status: Status) =>
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));

  const connect = async (id: string) => {
    try {
      await axiosClient.post("/friends/request", { targetId: id });
      setStatus(id, "PENDING");
    } catch (err) {
      console.error("Failed to send request", err);
    }
  };

  const accept = async (id: string) => {
    try {
      await axiosClient.put("/friends/accept", { targetId: id });
      setStatus(id, "ACCEPTED");
    } catch (err) {
      console.error("Failed to accept request", err);
    }
  };

  const unfollow = async (id: string) => {
    try {
      await axiosClient.delete("/friends/unfollow", { data: { targetId: id } });
      setStatus(id, "NONE");
    } catch (err) {
      console.error("Failed to unfollow", err);
    }
  };

  const unblock = async (id: string) => {
    try {
      await axiosClient.put("/friends/unblock", { targetId: id });
      setStatus(id, "NONE");
    } catch (err) {
      console.error("Failed to unblock", err);
    }
  };

  return (
    <div className="w-[80%] mx-auto p-4 md:p-8 space-y-6 pb-10 ">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900">People</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {people.filter((p) => p.status === "ACCEPTED").length} connections
          </p>
        </div>

        <form onSubmit={handleUserSearch} className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or title"
            className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:border-global transition-colors"
          />
        </form>
      </div>

      {people.length === 0 ? (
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
          {people.map((p) => (
            <div
              key={p.id}
              className=" border border-slate-200  p-4 flex items-center justify-between gap-4 hover:bg-global/5 cursor-pointer transition-shadow"
            >
              <div className="flex items-center gap-3">
                {p.image ? (
                  <img
                    src={!p.image ? '../../../public/profile.jpeg' : `${BACK_URL}/public/${p.image}`}
                    className="h-12 w-12 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <span className="h-12 w-12 rounded-full bg-global/14 text-global font-bold flex items-center justify-center shrink-0">
                    {p.firstname.charAt(0).toUpperCase()}
                    {p.lastname.charAt(0).toUpperCase()}
                  </span>
                )}

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {p.firstname} {p.lastname}
                  </h3>
                  <p className="text-xs text-gray-400 truncate">{p.headline}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  to={`/users/${p.id}/profile`}
                  className="flex-1 text-center px-3 py-2 border border-slate-200 text-slate-600 hover:border-global hover:text-global font-semibold text-xs transition-colors"
                >
                  View profile
                </Link>

                {p.status === "NONE" && (
                  <button
                    type="button"
                    onClick={() => connect(p.id)}
                    className="flex-1 px-3 py-2 cursor-pointer flex items-center justify-center gap-1.5 bg-global border border-global text-white hover:bg-global-hover font-semibold text-xs transition-colors"
                  >
                    <UserPlus2Icon className="w-4 h-4" />
                    Connect
                  </button>
                )}

                {p.status === "PENDING" && (
                  <button
                    type="button"
                    disabled
                    className="flex-1 px-3 py-2 flex items-center justify-center gap-1.5 bg-slate-50 border border-slate-200 text-gray-400 font-semibold text-xs cursor-not-allowed"
                  >
                    <Clock className="w-4 h-4" />
                    Pending
                  </button>
                )}

                {p.status === "PENDING_RECEIVED" && (
                  <button
                    type="button"
                    onClick={() => accept(p.id)}
                    className="flex-1 px-3 py-2 cursor-pointer flex items-center justify-center gap-1.5 bg-global border border-global text-white hover:bg-global-hover font-semibold text-xs transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    Accept
                  </button>
                )}

                {p.status === "ACCEPTED" && (
                  <button
                    type="button"
                    onClick={() => unfollow(p.id)}
                    className="group flex-1 px-3 py-2 cursor-pointer flex items-center justify-center gap-1.5 border border-global text-global hover:border-rose-400 hover:text-rose-500 font-semibold text-xs transition-colors"
                  >
                    <span className="flex items-center gap-1.5 group-hover:hidden">
                      <Check className="w-4 h-4" />
                      Connected
                    </span>
                    <span className="hidden group-hover:inline">Unfollow</span>
                  </button>
                )}

                {p.status === "UNBLOCK" && (
                  <button
                    type="button"
                    onClick={() => unblock(p.id)}
                    className="flex-1 px-3 py-2 cursor-pointer flex items-center justify-center gap-1.5 border border-rose-400 text-rose-500 hover:bg-rose-500 hover:text-white font-semibold text-xs transition-colors"
                  >
                    Unblock
                  </button>
                )}

                {p.status === "UNAVAILABLE" && (
                  <button
                    type="button"
                    disabled
                    className="flex-1 px-3 py-2 flex items-center justify-center gap-1.5 bg-slate-50 border border-slate-200 text-gray-400 font-semibold text-xs cursor-not-allowed"
                  >
                    Unavailable
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FriendsList;