export const queryKeys = {
  user: (fid?: number) => (fid === undefined ? ["user"] : ["user", fid]),
  neynarUser: (fid?: number) => ["neynarUser", fid],
  userFlashesFeed: (fid?: number, search?: string) => ["flashes", "feed", fid, search],
  newFlashes: (feedKey: readonly unknown[]) => ["new-flashes", ...feedKey],
  flashStats: (fid?: number) => ["flashStats", fid],
  leaderboard: (limit?: number) => ["leaderboard", limit],
  progress: (fid?: number, days?: number, order?: "ASC" | "DESC", timezone?: string) => [
    "progress",
    fid,
    days,
    order,
    timezone,
  ],
  globalCities: () => ["global-cities"],
  trendingCities: () => ["trending-cities"],
  globalFlashes: (city?: string) => ["global-flashes", city],
  searchPlayers: (prefix: string) => ["search-players", prefix],
};
