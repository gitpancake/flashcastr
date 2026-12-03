import { useQuery } from "@tanstack/react-query";
import { trendingCitiesOptions } from "~/lib/queries/flashes";

export function useGetTrendingCities() {
  return useQuery(trendingCitiesOptions());
}
