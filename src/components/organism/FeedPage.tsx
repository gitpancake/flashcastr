import { HomeFeed } from "~/components/molecule/HomeFeedSearch";
import { ErrorBoundary } from "~/components/atom/ErrorBoundary";
import { flashesApi, FlashResponse } from "~/lib/api.flashcastr.app/flashes";
import { FETCH } from "~/lib/constants";

export default async function FeedPage() {
  let initialFlashes: FlashResponse[] = [];
  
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
