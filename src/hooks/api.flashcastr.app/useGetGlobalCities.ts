import { useQuery } from "@tanstack/react-query";
import { globalCitiesOptions } from "~/lib/queries/flashes";

export function useGetGlobalCities(enabled: boolean) {
  return useQuery({ ...globalCitiesOptions(), enabled });
}
