import { useQuery } from "@tanstack/react-query";
import { userOptions } from "~/lib/queries/users";

export function useGetUser(fid?: number) {
  return useQuery(userOptions(fid));
}
