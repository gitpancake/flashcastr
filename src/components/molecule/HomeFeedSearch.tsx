"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Feed from "~/components/molecule/Feed";
import type { Flash } from "~/lib/flash";

function useActiveSearch() {
  return useSearchParams().get("search")?.trim() || undefined;
}

function SearchedFeed({ initialFlashes }: { initialFlashes: Flash[] }) {
  const router = useRouter();
  const activeSearch = useActiveSearch();

  return <Feed initialFlashes={initialFlashes} search={activeSearch} onClearSearch={() => router.push("/")} />;
}

export function HomeFeed({ initialFlashes }: { initialFlashes: Flash[] }) {
  return (
    <Suspense fallback={<Feed initialFlashes={initialFlashes} />}>
      <SearchedFeed initialFlashes={initialFlashes} />
    </Suspense>
  );
}
