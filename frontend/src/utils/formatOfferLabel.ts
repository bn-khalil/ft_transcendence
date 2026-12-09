export function formatLabel(value?: string) {
  return value?.toLowerCase().split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ") ?? "";
}

export function formatOfferDate(value?: string | Date) {
  if (!value) return undefined;
  const date = new Date(typeof value === "string" ? value.replace(" ", "T") : value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}
