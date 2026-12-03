import { HomeFeed } from "~/components/molecule/HomeFeedSearch";
import { ErrorBoundary } from "~/components/atom/ErrorBoundary";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import type { Flash } from "~/lib/flash";
import { FETCH } from "~/lib/constants";

export default async function FeedPage() {
  let initialFlashes: Flash[] = [];
  
  try {
    initialFlashes = await flashesApi.getFlashes(FETCH.INITIAL_PAGE, FETCH.LIMIT);
  } catch (error) {
    console.error("Failed to fetch initial flashes, using empty array:", error);
    // App will work in fallback mode with empty flashes
  }

  return (
    <ErrorBoundary>
      <HomeFeed initialFlashes={initialFlashes} />
    </ErrorBoundary>
  );
}
