"use client";

import { useState } from "react";
import { AvatarImage } from "~/components/atom/AvatarImage";
import {
  useAdminSearchUsers,
  useExperimentalUserChange,
  useExperimentalUsers,
} from "~/hooks/api.flashcastr.app/useAdminExperimentalUsers";

export function AdminPanel() {
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const usersQuery = useExperimentalUsers();
  const searchQueryResult = useAdminSearchUsers(submittedQuery);
  const addUser = useExperimentalUserChange("POST");
  const removeUser = useExperimentalUserChange("DELETE");

  const experimentalUsers = usersQuery.data ?? [];
  const searchResults = searchQueryResult.data ?? [];
  const searchLoading = searchQueryResult.isFetching;
  const loading = usersQuery.isPending;
  const latestChange = addUser.submittedAt >= removeUser.submittedAt ? addUser : removeUser;
  const error = [usersQuery, searchQueryResult, latestChange].find((query) => query.error)?.error?.message ?? null;

  const searchUsers = (query: string) => setSubmittedQuery(query.trim());
  const addExperimentalUser = (userFid: number) => addUser.mutate(userFid);
  const removeExperimentalUser = (userFid: number) => removeUser.mutate(userFid);

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto p-2 sm:p-6 ">
        <div className="text-center py-12">
          <div className="text-foreground text-lg">LOADING ADMIN PANEL...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-6 ">
      {/* Header */}
      <div className="text-center mb-6">
        <pre className="text-foreground text-xs leading-none mb-2">
{`
 █████╗ ██████╗ ███╗   ███╗██╗███╗   ██╗
██╔══██╗██╔══██╗████╗ ████║██║████╗  ██║
███████║██║  ██║██╔████╔██║██║██╔██╗ ██║
██╔══██║██║  ██║██║╚██╔╝██║██║██║╚██╗██║
██║  ██║██████╔╝██║ ╚═╝ ██║██║██║ ╚████║
╚═╝  ╚═╝╚═════╝ ╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝
`}
        </pre>
        <div className="text-muted text-xs">EXPERIMENTAL USERS CONTROL PANEL</div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-surface border border-danger text-danger text-sm">
          [!] {error}
        </div>
      )}

      {/* User Search */}
      <div className="bg-surface border border-foreground p-4 mb-6">
        <div className="text-foreground text-sm font-bold mb-3">SEARCH USERS</div>
        
        <div className="flex gap-2 mb-4">
          <div className="flex-1">
            <input
              type="text"
              aria-label="Search users"
              placeholder="SEARCH USERNAME..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") searchUsers(searchQuery);
              }}
              className="w-full bg-surface border border-foreground text-foreground px-3 py-2 text-base tracking-wide outline-hidden placeholder:text-muted focus:bg-background transition-colors duration-base"
            />
          </div>
          <button
            onClick={() => searchUsers(searchQuery)}
            disabled={searchLoading || searchQuery.trim().length < 2}
            className="min-h-[44px] px-4 py-2 text-xs border border-foreground text-foreground hover:bg-foreground hover:text-background transition-all duration-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {searchLoading ? 'SEARCHING...' : 'SEARCH'}
          </button>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="space-y-2">
            <div className="text-muted text-xs mb-2">SEARCH RESULTS:</div>
            {searchResults.map((user) => (
              <div
                key={user.fid}
                className="flex items-center gap-3 p-3 bg-background border border-border hover:border-foreground transition-colors"
              >
                <AvatarImage
                  src={user.pfpUrl}
                  alt={`${user.username} avatar`}
                  width={40}
                  height={40}
                  className="rounded-full border border-border"
                />
                <div className="flex-1">
                  <div className="text-white font-bold text-sm">@{user.username}</div>
                  <div className="text-muted text-xs">{user.displayName}</div>
                  <div className="text-muted text-xs">
                    FID: {user.fid} • {user.followerCount} followers
                  </div>
                </div>
                <button
                  onClick={() => addExperimentalUser(user.fid)}
                  disabled={experimentalUsers.includes(user.fid) || addUser.isPending}
                  className="min-h-[44px] px-3 py-1 text-xs border border-foreground text-foreground hover:bg-foreground hover:text-background transition-all duration-base disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {experimentalUsers.includes(user.fid) ? '[✓] ADDED' : '[+] ADD'}
                </button>
              </div>
            ))}
          </div>
        )}

        {submittedQuery.length >= 2 && searchResults.length === 0 && !searchLoading && !searchQueryResult.isError && (
          <div className="text-muted text-xs mt-2">
            No users found for &quot;{searchQuery}&quot;
          </div>
        )}
      </div>

      {/* Current Experimental Users */}
      <div className="bg-surface border border-foreground p-4">
        <div className="text-foreground text-sm font-bold mb-3">
          EXPERIMENTAL USERS ({experimentalUsers.length})
        </div>
        
        {experimentalUsers.length === 0 ? (
          <div className="text-muted text-xs">
            No experimental users added yet. Search and add users above.
          </div>
        ) : (
          <div className="space-y-2">
            {experimentalUsers.map((userFid) => (
              <div
                key={userFid}
                className="flex items-center justify-between p-3 bg-background border border-border"
              >
                <div>
                  <div className="text-white font-bold text-sm">FID: {userFid}</div>
                  <div className="text-muted text-xs">Has access to experimental features</div>
                </div>
                <button
                  onClick={() => removeExperimentalUser(userFid)}
                  className="min-h-[44px] px-3 py-1 text-xs border border-danger text-danger hover:bg-danger hover:text-background transition-all duration-base"
                >
                  [X] REMOVE
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 text-center text-xs text-muted">
        <div>EXPERIMENTAL USERS GET ACCESS TO MAP AND OTHER BETA FEATURES</div>
      </div>
    </div>
  );
}