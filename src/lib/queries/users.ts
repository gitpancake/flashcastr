import { queryOptions } from "@tanstack/react-query";
import axios from "axios";
import { usersApi } from "~/lib/api.flashcastr.app/users";
import { queryKeys } from "~/lib/queryKeys";

export const userOptions = (fid?: number) =>
  queryOptions({
    queryKey: queryKeys.user(fid),
    queryFn: () => usersApi.getUser(fid),
    enabled: !!fid,
  });

export const neynarUserOptions = (fid?: number) =>
  queryOptions({
    queryKey: queryKeys.neynarUser(fid),
    queryFn: async () => {
      const response = await axios.get(`/api/neynar/user?fid=${fid}`);
      return response.status === 200 ? response.data : null;
    },
    enabled: !!fid,
  });
