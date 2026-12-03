import { useQuery } from "@tanstack/react-query";
import { neynarUserOptions } from "~/lib/queries/users";

export const useGetNeynarUser = ({ fid }: { fid?: number }) => useQuery(neynarUserOptions(fid));
