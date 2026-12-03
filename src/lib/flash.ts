import { z } from "zod";
import { parseTimestamp } from "~/lib/help/parseTimestamp";

export const FLASH_CONFIDENCE_THRESHOLD = 0.8;

const wireNumber = z.union([z.string(), z.number()]);

const flashId = wireNumber.transform((value, ctx) => {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: `not a flash id: ${value}` });
    return z.NEVER;
  }
  return parsed;
});

const unixSeconds = wireNumber
  .nullish()
  .transform((value) => parseTimestamp(value === null || value === undefined ? null : String(value)));

const nullableString = z.string().nullish().transform((value) => value ?? null);

const identificationSchema = z.object({
  id: z.number(),
  matched_flash_id: z.string(),
  matched_flash_name: nullableString,
  similarity: z.number(),
  confidence: z.number(),
});

const farcasterUserSchema = z.object({
  fid: z.number(),
  username: nullableString,
  pfp_url: nullableString,
  cast_hash: nullableString,
});

export const flashSchema = z.object({
  flash_id: flashId,
  city: nullableString,
  player: nullableString,
  img: nullableString,
  ipfs_cid: nullableString,
  image_url: nullableString,
  text: nullableString,
  timestamp: unixSeconds,
  flash_count: nullableString,
  farcaster_user: farcasterUserSchema.nullish().transform((value) => value ?? null),
  identification: identificationSchema.nullish().transform((value) => value ?? null),
});

export type Flash = z.output<typeof flashSchema>;
export type FlashIdentification = z.output<typeof identificationSchema>;
export type FarcasterUser = z.output<typeof farcasterUserSchema>;

function describeIssues(label: string, error: z.ZodError): string {
  const details = error.issues
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
  return `Invalid ${label} response: ${details}`;
}

function parseWith<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, label: string, raw: unknown): T {
  const result = schema.safeParse(raw);
  if (!result.success) throw new Error(describeIssues(label, result.error));
  return result.data;
}

export function parseFlash(raw: unknown): Flash {
  return parseWith(flashSchema, "flash", raw);
}

const flashFeedItemSchema = z
  .object({
    user_fid: z.number(),
    user_pfp_url: nullableString,
    user_username: nullableString,
    cast_hash: nullableString,
    flash: flashSchema,
  })
  .transform(
    ({ user_fid, user_pfp_url, user_username, cast_hash, flash }): Flash => ({
      ...flash,
      farcaster_user: { fid: user_fid, username: user_username, pfp_url: user_pfp_url, cast_hash },
    })
  );

export function parseFlashFeedItem(raw: unknown): Flash {
  return parseWith(flashFeedItemSchema, "flash", raw);
}

export function parseFlashFeed(raw: unknown): Flash[] {
  return parseWith(z.array(flashFeedItemSchema), "flash", raw);
}

export function parseFlashList(raw: unknown): Flash[] {
  return parseWith(z.array(flashSchema), "flash", raw);
}

const leaderboardEntrySchema = z
  .object({
    fid: z.number(),
    username: z.string(),
    pfp_url: nullableString,
    flash_count: z.number(),
    city_count: z.number(),
  })
  .transform(({ flash_count, city_count, ...entry }) => ({
    ...entry,
    flashCount: flash_count,
    citiesCount: city_count,
  }));

export type LeaderboardEntry = z.output<typeof leaderboardEntrySchema>;

export function parseLeaderboard(raw: unknown): LeaderboardEntry[] {
  return parseWith(z.array(leaderboardEntrySchema), "leaderboard", raw);
}

export function confidentName(flash: Flash): string | null {
  const identification = flash.identification;
  if (!identification || identification.confidence < FLASH_CONFIDENCE_THRESHOLD) return null;
  return identification.matched_flash_name;
}

export interface FlashCardData {
  id: string;
  flashId: number;
  city: string;
  player: string;
  avatarUrl?: string | null;
  imageSrc: string;
  timestampSeconds: number;
  text?: string | null;
  imageHref: string;
  playerHref?: string;
}

export function toFlashCard(flash: Flash): FlashCardData | null {
  if (flash.timestamp === null) return null;
  const user = flash.farcaster_user;
  const player = user?.username || flash.player || "";
  return {
    id: String(flash.flash_id),
    flashId: flash.flash_id,
    city: flash.city ?? "",
    player,
    avatarUrl: user?.pfp_url || null,
    imageSrc: flash.image_url ?? "",
    timestampSeconds: flash.timestamp,
    text: flash.text || undefined,
    imageHref: `/flash/${flash.flash_id}`,
    playerHref: user?.fid ? `/profile/${user.fid}` : `/?search=${encodeURIComponent(flash.player ?? "")}`,
  };
}
