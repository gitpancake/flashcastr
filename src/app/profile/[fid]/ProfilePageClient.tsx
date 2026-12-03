"use client";

import { Loading } from "~/components/atom/Loading";
import UserProfile from "~/components/organism/UserProfile";
import { useGetUser } from "~/hooks/api.flashcastrs.app/useGetUser";

export default function ProfilePageClient({ fid }: { fid: number }) {
  const { data, isLoading: userLoading } = useGetUser(fid);

  if (userLoading) {
    return <Loading />;
  }

  return <UserProfile user={data?.[0]} />;
}
