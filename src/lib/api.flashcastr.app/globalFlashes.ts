import { BaseApi } from "./base";
import { parseFlash, parseFlashList, type Flash } from "~/lib/flash";

export interface GlobalFlashResponse {
  items: Flash[];
  hasNext: boolean;
}

export interface TrendingCity {
  city: string;
  count: number;
}

const FLASH_CORE_FIELDS = `
  flash_id
  city
  player
  img
  ipfs_cid
  text
  timestamp
  flash_count
  image_url
`;

export class GlobalFlashesApi extends BaseApi {
  public async getGlobalFlashes(
    page: number = 1,
    limit: number = 40,
    city?: string | null,
    player?: string | null
  ): Promise<GlobalFlashResponse> {
    try {
      const variables: Record<string, unknown> = {
        page,
        limit,
      };

      if (city) variables.city = city;
      if (player) variables.player = player;

      const data = await this.graphql<{ globalFlashes: unknown }>(
        `
          query GlobalFlashes($city: String, $player: String, $page: Int, $limit: Int) {
            globalFlashes(city: $city, player: $player, page: $page, limit: $limit) {
              ${FLASH_CORE_FIELDS}
            }
          }
        `,
        variables
      );

      const items = parseFlashList(data.globalFlashes ?? []);
      const hasNext = items.length === limit;

      return { items, hasNext };
    } catch (error) {
      console.error("Error fetching global flashes:", error);
      throw error;
    }
  }

  public async getGlobalCities(): Promise<string[]> {
    try {
      const data = await this.graphql<{ getAllCities: string[] }>(`
          query GetAllCities {
            getAllCities
          }
        `);

      return data.getAllCities || [];
    } catch (error) {
      console.error("Error fetching cities:", error);
      throw error;
    }
  }

  public async getTrendingCities(
    excludeParis: boolean = true,
    hours: number = 6
  ): Promise<TrendingCity[]> {
    try {
      const data = await this.graphql<{ getTrendingCities: TrendingCity[] }>(
        `
          query GetTrendingCities($excludeParis: Boolean, $hours: Int) {
            getTrendingCities(excludeParis: $excludeParis, hours: $hours) {
              city
              count
            }
          }
        `,
        { excludeParis, hours }
      );

      return data.getTrendingCities || [];
    } catch (error) {
      console.error("Error fetching trending cities:", error);
      throw error;
    }
  }
}

export const globalFlashesApi = new GlobalFlashesApi();

const UNIFIED_EXTRA_FIELDS = `
  farcaster_user {
    fid
    username
    pfp_url
    cast_hash
  }
  identification {
    id
    matched_flash_id
    matched_flash_name
    similarity
    confidence
  }
`;

export class UnifiedFlashesApi extends BaseApi {
  public async getUnifiedFlash(flash_id: number): Promise<Flash | null> {
    const data = await this.graphql<{ unifiedFlash: unknown }>(
      `
        query UnifiedFlash($flash_id: String!) {
          unifiedFlash(flash_id: $flash_id) {
            ${FLASH_CORE_FIELDS}
            ${UNIFIED_EXTRA_FIELDS}
          }
        }
      `,
      { flash_id: flash_id.toString() }
    );

    if (!data.unifiedFlash) return null;

    return parseFlash(data.unifiedFlash);
  }
}

export const unifiedFlashesApi = new UnifiedFlashesApi();
