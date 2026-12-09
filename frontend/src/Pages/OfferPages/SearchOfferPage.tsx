import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import ListOffersSection from "../../Sections/OfferSections/ListOffersSection";
import SearchOfferSection from "../../Sections/OfferSections/SearchOfferSection";
import { CITIES } from "../../constants/cities";
import { jobTypes, listCategories } from "../../constants/Filters";
import type { searchQueries } from "../../Services/Types";
import useUserStore from "../AuthPages/userStore";

interface SearchOfferPageProps {
  className?: string;
  exetantions?: boolean;
}

const cityOptions = CITIES.filter((city) => city.name !== "Anywhere");

function readPage(params: URLSearchParams) {
  const value = Number(params.get("page"));
  return Number.isInteger(value) && value >= 1 && value <= 2_147_483_647 ? value - 1 : 0;
}

async function findCity(name: string, signal: AbortSignal) {
  const knownCity = cityOptions.find((city) => city.name.toLowerCase() === name.toLowerCase());
  if (knownCity) return { userLon: knownCity.lon, userLat: knownCity.lat };

  const params = new URLSearchParams({ format: "json", city: name, limit: "1" });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal });
  if (!response.ok) throw new Error("Couldn’t find the profile city.");
  const [match] = (await response.json()) as { lon: string; lat: string }[];
  if (!match) return null;
  const userLon = Number(match.lon);
  const userLat = Number(match.lat);
  return Number.isFinite(userLon) && Number.isFinite(userLat) ? { userLon, userLat } : null;
}

export default function SearchOfferPage({ className }: SearchOfferPageProps) {
  const userId = useUserStore((state) => state.user.id);
  const profileLocation = useUserStore((state) => state.user.location?.trim() ?? "");
  const [params, setParams] = useSearchParams();
  const requestedLocation = params.get("near");
  const selectedCity = cityOptions.find((city) => city.name === requestedLocation);
  const near = selectedCity?.name ?? (requestedLocation === "anywhere" || !profileLocation || !userId ? "anywhere" : "");
  const profileRanking = useQuery({
    queryKey: ["job-search-profile-city", profileLocation],
    queryFn: ({ signal }) => findCity(profileLocation, signal),
    enabled: Boolean(userId && profileLocation && !near),
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const rankedCity = selectedCity?.name || (!near && profileRanking.data ? profileLocation : undefined);
  const search: searchQueries = {
    ...(selectedCity
      ? { userLon: selectedCity.lon, userLat: selectedCity.lat }
      : !near ? profileRanking.data : undefined),
    searchKey: params.get("q")?.trim() || "",
    categories: listCategories.filter((category) => params.getAll("category").includes(category)),
    jobTypes: jobTypes.filter((type) => params.getAll("type").includes(type)),
    page: readPage(params),
  };

  function applySearch(searchKey: string, city: string) {
    const next = new URLSearchParams(params);
    if (searchKey) next.set("q", searchKey);
    else next.delete("q");
    if (city && (city !== "anywhere" || Boolean(profileLocation && userId))) next.set("near", city);
    else next.delete("near");
    next.delete("page");
    setParams(next);
  }

  function handleSearchChange(changes: searchQueries) {
    const next = new URLSearchParams(params);
    if (changes.categories) {
      next.delete("category");
      changes.categories.forEach((category) => next.append("category", category));
    }
    if (changes.jobTypes) {
      next.delete("type");
      changes.jobTypes.forEach((type) => next.append("type", type));
    }
    if (changes.page) next.set("page", String(changes.page + 1));
    else next.delete("page");
    setParams(next);
  }

  function clearSearch() {
    setParams(profileLocation ? { near: "anywhere" } : {});
  }

  return (
    <div className={`mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-8 sm:pt-9 ${className ?? ""}`}>
      <SearchOfferSection
        keyword={search.searchKey ?? ""}
        near={near}
        cities={cityOptions}
        profileLocation={userId ? profileLocation : ""}
        onSearch={applySearch}
      />
      <ListOffersSection
        search={search}
        rankedCity={rankedCity || undefined}
        onSearch={handleSearchChange}
        onReset={clearSearch}
      />
    </div>
  );
}
