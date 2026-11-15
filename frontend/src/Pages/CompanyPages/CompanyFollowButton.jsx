import { useEffect, useState } from "react";
import { UserPlus, UserCheck } from "lucide-react";
import { followCompany, getCompanyFollowStatus, unfollowCompany } from "../../network/lib/company";
import { sendNotification, sendReq } from "../../network/lib/user";
import useUserStore from "../AuthPages/userStore";

export default function CompanyFollowButton({ companyId }) {
  const [following, setFollowing] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
	const user = useUserStore((state) => state.user)


  function loadStatus() {
    let active = true;
    setBusy(true);
    setError("");
    getCompanyFollowStatus(companyId)
      .then(({ data }) => {
        if (active) setFollowing(data === "ACCEPTED");
      })
      .catch(() => {
        if (active) {
          setFollowing(null);
          setError("Could not load follow status. Please retry.");
        }
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => { active = false; };
  }

  useEffect(loadStatus, [companyId]);

  async function toggleFollow() {
    if (busy || following === null) return;
    setBusy(true);
    setError("");
    try {
      if (following) {
        await unfollowCompany(companyId);
        // await unfollowReq(companyId);
      }
      else {
        await followCompany(companyId);
        const res = await sendNotification({
            recipientId: companyId,
            type: "FOLLOW",
            message: "Followed you",
            link: `/users/${user.id}`
        });
        console.log(res)
      }
      setFollowing(!following);
    } catch(error) {
      console.log(error)
      setFollowing(null);
      setError("Could not update follow status. Retry to check the saved state.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full flex-col items-start gap-2 md:w-auto">
      <button
        type="button"
        onClick={following === null ? loadStatus : toggleFollow}
        disabled={busy}
        aria-pressed={following === true}
        className="flex w-full items-center justify-center gap-2 bg-[#FF8C42] px-4 py-2 text-sm font-bold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
      >
        {following ? <UserCheck size={20} /> : <UserPlus size={20} />}
        {busy ? "Please wait..." : following === null ? "Retry" : following ? "Unfollow" : "Follow"}
      </button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
