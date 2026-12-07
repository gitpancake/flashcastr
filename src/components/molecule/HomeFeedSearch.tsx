"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Feed from "~/components/molecule/Feed";
import type { Flash } from "~/lib/flash";

function useActiveSearch() {
  return useSearchParams().get("search")?.trim() || undefined;
}

type ServerFeed = {
  initialFlashes: Flash[];
  initialFlashesFetchedAt: number;
};

function SearchedFeed(serverFeed: ServerFeed) {
  const router = useRouter();
  const activeSearch = useActiveSearch();

  return <Feed {...serverFeed} search={activeSearch} onClearSearch={() => router.push("/")} />;
}

export function HomeFeed(serverFeed: ServerFeed) {
  return (
    <Suspense fallback={<Feed {...serverFeed} />}>
      <SearchedFeed {...serverFeed} />
    </Suspense>
  );
}
