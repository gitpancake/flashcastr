import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/queryKeys";
import { adminSearchUsersOptions, experimentalUsersOptions, sendExperimentalUserChange } from "~/lib/queries/admin";

export const useExperimentalUsers = () => useQuery(experimentalUsersOptions());

export const useAdminSearchUsers = (query: string) => useQuery(adminSearchUsersOptions(query));

export const useExperimentalUserChange = (method: "POST" | "DELETE") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userFid: number) => sendExperimentalUserChange(method, userFid),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.adminExperimentalUsers() }),
  });
};
