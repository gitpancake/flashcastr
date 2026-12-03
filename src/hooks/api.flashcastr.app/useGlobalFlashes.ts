import { useInfiniteQuery } from "@tanstack/react-query";
import { globalFlashesOptions } from "~/lib/queries/flashes";

export function useGlobalFlashes(city?: string | null) {
  return useInfiniteQuery({ ...globalFlashesOptions(city), placeholderData: (previous) => previous });
}
