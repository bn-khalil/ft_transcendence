import { useLocation } from "react-router-dom";
import { sendNotification, getUserByAuthId } from "../../network/lib/user";
import { getCompanyByOwnerAuthId } from "../../network/lib/company";
import useUserStore from "../AuthPages/userStore";
import useCompanyStore from "../AuthPages/Companystore";

export function useFeedNotify() {
  const user = useUserStore((s) => s.user);
  const { company } = useCompanyStore();
  const { pathname } = useLocation();
  const isCompanyContext = user.role === "COMPANY" || pathname.startsWith("/company/");

  const actorName = isCompanyContext
    ? (company.name || "Company")
    : ([user.firstname, user.lastname].filter(Boolean).join(" ") || user.username || "Someone");

  const notify = (
    recipientAuthId: string,
    recipientRole: string | null,
    type: string,
    message: string,
    postId: string,
    postAuthorRole: string | null,
  ) => {
    const link = postAuthorRole === "COMPANY" ? `/company/posts/${postId}` : `/posts/${postId}`;
    (async () => {
      try {
        let recipientId: string | undefined;
        if (recipientRole === "COMPANY") {
          const res = await getCompanyByOwnerAuthId(recipientAuthId);
          recipientId = res.data?.id;
        } else {
          const res = await getUserByAuthId(recipientAuthId);
          recipientId = res.data?.id;
        }
        if (recipientId) {
          await sendNotification({ recipientId, type, message, link });
        }
      } catch {}
    })();
  };

  return { notify, actorName };
}
