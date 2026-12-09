import { useQuery } from "@tanstack/react-query";
import { offersList } from "../../Services/OfferServices";
import type { OfferDto } from "../../Services/Types";

export function usePublicOpenings(category: string | null = null) {
  return useQuery({
    queryKey: ["public-openings", category],
    queryFn: async (): Promise<OfferDto[]> => {
      const response = await offersList({ page: 0, size: 6, categories: category ? [category] : undefined });
      return response.data.content;
    },
  });
}
