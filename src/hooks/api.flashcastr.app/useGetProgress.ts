import { useQuery } from "@tanstack/react-query";
import { progressOptions } from "~/lib/queries/flashes";

export const useGetProgress = (fid: number | undefined, days: number = 7, order: "ASC" | "DESC" = "ASC") => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return useQuery({
    ...progressOptions(fid, days, order, timezone),
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === fid ? previous : undefined),
  });
};
