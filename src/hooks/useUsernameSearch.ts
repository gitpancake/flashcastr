import { useState } from "react";
import { isAnonymousUsername } from "~/hooks/useSignerFlow";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";

type UsernameSearchStatus = "idle" | "loading" | "found" | "not_found" | "error";

const INPUT_ERROR_ANONYMOUS = "The username 'Anonymous' is not allowed. Please choose a different username.";

export function useUsernameSearch() {
  const [username, setUsername] = useState("");
  const [searchedUsername, setSearchedUsername] = useState("");
  const [searchStatus, setSearchStatus] = useState<UsernameSearchStatus>("idle");
  const [searchError, setSearchError] = useState<string | null>(null);
  const canSearch = searchStatus === "idle" && username.length > 0;

  const resetSearch = () => {
    setSearchStatus("idle");
    setSearchError(null);
    setSearchedUsername("");
  };

  const editUsername = (value: string) => {
    if (searchStatus === "loading") return;
    setUsername(value.trim());
    resetSearch();
  };

  const search = async () => {
    if (!canSearch) return;
    setSearchedUsername(username);

    if (isAnonymousUsername(username)) {
      setSearchError(INPUT_ERROR_ANONYMOUS);
      setSearchStatus("error");
      return;
    }

    setSearchStatus("loading");
    try {
      const players = await flashesApi.getAllPlayers(username);
      setSearchStatus(players.length > 0 ? "found" : "not_found");
    } catch (error) {
      console.error("Failed to search for player:", error);
      setSearchStatus("error");
      setSearchError("Error searching for username.");
    }
  };

  return { username, searchedUsername, searchStatus, searchError, canSearch, editUsername, search, resetSearch };
}
