import { useQuery } from "@tanstack/react-query";
import useUserStore from "../AuthPages/userStore";
import useCompanyStore from "../AuthPages/Companystore";
import { getUserByAuthId } from "../../network/lib/user";
import { getAuthProfileWithID } from "../../network/lib/auth";
import { getCompanyByOwnerAuthId } from "../../network/lib/company";
import { BACK_URL } from "../AuthPages/global";

export interface AuthorProfile {
  name: string;
  image: string | null;
  role: "USER" | "COMPANY";
  profileUrl: string | null;
}

export function getAuthIdFromToken(): string | null {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload)?.id || null;
  } catch {
    return null;
  }
}

function resolveImageUrl(image: string | undefined | null): string | null {
  if (!image) return null;
  if (image.startsWith("http")) return image;
  return `${BACK_URL}/public/${image}`;
}

export function useAuthorProfile(
  authorId: string | null,
  authorRole: string | null
): AuthorProfile | null {
  const user = useUserStore((s) => s.user);
  const { company } = useCompanyStore();

  const authId = getAuthIdFromToken();
  const isCurrentUser = !!authorId && authorId === authId;
  const isCompanyRole = authorRole === "COMPANY";

  const { data } = useQuery({
    queryKey: ["author-profile", authorId],
    queryFn: async (): Promise<AuthorProfile | null> => {
      if (!authorId) return null;

      if (isCompanyRole) {
        try {
          const res = await getCompanyByOwnerAuthId(authorId);
          const c = res.data as any;
          return {
            name: c.name || "Company",
            image: c.logoUrl ? resolveImageUrl(c.logoUrl) : null,
            role: "COMPANY",
            profileUrl: c.id ? `/companies/${c.id}` : null,
          };
        } catch {
          try {
            const res = await getAuthProfileWithID({ id: authorId });
            return {
              name: res.data.username || "Company",
              image: null,
              role: "COMPANY",
              profileUrl: null,
            };
          } catch {
            return null;
          }
        }
      }

      try {
        const res = await getUserByAuthId(authorId);
        const p = res.data as any;
        return {
          name:
            [p.firstname, p.lastname].filter(Boolean).join(" ") ||
            p.username ||
            "User",
          image: resolveImageUrl(p.image),
          role: "USER",
          profileUrl: p.id ? `/users/${p.id}/profile` : null,
        };
      } catch {
        try {
          const res = await getAuthProfileWithID({ id: authorId });
          return {
            name: res.data.username || "User",
            image: null,
            role: "USER",
            profileUrl: null,
          };
        } catch {
          return null;
        }
      }
    },
    enabled: !!authorId && !isCurrentUser,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  if (!authorId) return null;

  if (isCurrentUser) {
    if (user.role === "COMPANY") {
      return {
        name: company.name || user.username || "Company",
        image: company.logoUrl || null,
        role: "COMPANY",
        profileUrl: "/company/profile",
      };
    }
    return {
      name:
        [user.firstname, user.lastname].filter(Boolean).join(" ") ||
        user.username ||
        "You",
      image: resolveImageUrl(user.image),
      role: "USER",
      profileUrl: "/@me/profile",
    };
  }

  if (!data) return null;

  if (user.role === "COMPANY" && data.role === "USER" && data.profileUrl) {
    return {
      ...data,
      profileUrl: data.profileUrl.replace("/users/", "/company/users/"),
    };
  }

  return data;
}
