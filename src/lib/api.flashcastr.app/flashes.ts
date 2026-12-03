import { BaseApi } from "./base";

import { parseFlashFeed, parseLeaderboard, type Flash, type LeaderboardEntry } from "~/lib/flash";

export interface FlashStats {
  cities: string[];
  flashCount: number;
}

export interface DailyProgress {
  date: string;
  count: number;
}

const FLASH_NESTED_FIELDS = `
  flash_id
  city
  player
  timestamp
  img
  ipfs_cid
  image_url
`;

export class FlashesApi extends BaseApi {
  public async getFlashes(page: number = 1, limit: number = 40, fid?: number, search?: string): Promise<Flash[]> {
    const variables: Record<string, number | string | undefined> = {
      page,
      limit,
    };

    // Only include fid and search in variables if they are defined
    if (fid !== undefined && fid !== null) {
      variables.fid = fid;
    }
    if (search !== undefined && search !== null) {
      variables.username = search;
    }

    const data = await this.graphql<{ flashes: unknown }>(
      `
        query Flashes($page: Int!, $limit: Int!, $fid: Int, $username: String) {
          flashes(page: $page, limit: $limit, fid: $fid, username: $username) {
              user_fid
              user_pfp_url
              user_username
              flash {
                ${FLASH_NESTED_FIELDS}
              }
              cast_hash
          }
        }
      `,
      variables
    );

    return parseFlashFeed(data.flashes);
  }

  public async getFlashStats(fid?: number): Promise<FlashStats> {
    if (!fid) {
      return {
        cities: [],
        flashCount: 0,
      };
    }

    const data = await this.graphql<{ flashesSummary: FlashStats }>(
      `
        query FlashStats($fid: Int!) {
          flashesSummary(fid: $fid) {
            cities
            flashCount
          }
        }
      `,
      { fid }
    );

    return data.flashesSummary;
  }

  public async searchPlayers(prefix: string, limit: number): Promise<string[]> {
    const data = await this.graphql<{ searchFlashesPlayers: string[] }>(
      `
        query SearchFlashesPlayers($prefix: String!, $limit: Int) {
          searchFlashesPlayers(prefix: $prefix, limit: $limit)
        }
      `,
      { prefix, limit }
    );

    return data.searchFlashesPlayers || [];
  }

  public async getAllPlayers(username?: string): Promise<string[]> {
    const variables: Record<string, string | undefined> = {};
    if (username) {
      variables.username = username;
    }

    const data = await this.graphql<{ allFlashesPlayers: string[] }>(
      `
        query AllFlashesPlayers($username: String) {
          allFlashesPlayers(username: $username)
        }
      `,
      variables
    );

    return data.allFlashesPlayers || [];
  }

  public async getLeaderboard(limit: number = 100): Promise<LeaderboardEntry[]> {
    const data = await this.graphql<{ getLeaderboard: unknown }>(
      `
        query GetLeaderboard($limit: Int) {
          getLeaderboard(limit: $limit) {
            fid
            username
            pfp_url
            flash_count
            city_count
          }
        }
      `,
      { limit }
    );

    return parseLeaderboard(data.getLeaderboard ?? []);
  }

  public async getProgress(fid: number, days: number = 7, order: 'ASC' | 'DESC' = 'ASC', timezone?: string): Promise<DailyProgress[]> {
    try {
      const data = await this.graphql<{ progress: DailyProgress[] }>(
        `
          query GetProgress($fid: Int!, $days: Int!, $order: String, $timezone: String) {
            progress(fid: $fid, days: $days, order: $order, timezone: $timezone) {
              date
              count
            }
          }
        `,
        { fid, days, order, timezone }
      );

      return data?.progress || [];
    } catch (error) {
      console.error('getProgress error:', error);
      throw error;
    }
  }
}

export const flashesApi = new FlashesApi();
