"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Feed from "~/components/molecule/Feed";
import { FlashResponse } from "~/lib/api.flashcastr.app/flashes";

function useActiveSearch() {
  return useSearchParams().get("search")?.trim() || undefined;
}

function SearchedFeed({ initialFlashes }: { initialFlashes: FlashResponse[] }) {
  const router = useRouter();
  const activeSearch = useActiveSearch();

  return <Feed initialFlashes={initialFlashes} search={activeSearch} onClearSearch={() => router.push("/")} />;
}

export function HomeFeed({ initialFlashes }: { initialFlashes: FlashResponse[] }) {
  return (
    <Suspense fallback={<Feed initialFlashes={initialFlashes} />}>
      <SearchedFeed initialFlashes={initialFlashes} />
    </Suspense>
  );
}
