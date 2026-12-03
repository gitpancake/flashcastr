import { describe, expect, it } from "vitest";
import {
  FLASH_CONFIDENCE_THRESHOLD,
  hasConfidentName,
  parseFlash,
  parseFlashFeedItem,
  parseLeaderboard,
  toFlashCard,
} from "./flash";

const globalFlashFixture = {
  flash_id: "42",
  city: "Paris",
  player: "alice",
  img: "img.png",
  ipfs_cid: "cid",
  text: "hi",
  timestamp: "1700000000",
  flash_count: "3",
  image_url: "https://api.flashcastr.app/i/42",
};

describe("parseFlash", () => {
  it("turns the string flash_id and timestamp of the wire into numbers", () => {
    const flash = parseFlash(globalFlashFixture);

    expect(flash.flash_id).toBe(42);
    expect(flash.timestamp).toBe(1700000000);
    expect(flash.city).toBe("Paris");
    expect(flash.farcaster_user).toBeNull();
    expect(flash.identification).toBeNull();
  });
});

describe("parseFlash errors", () => {
  it("throws an error that names the field with the wrong type", () => {
    expect(() => parseFlash({ ...globalFlashFixture, city: 5 })).toThrow(/city/);
  });

  it("throws when flash_id is not a number", () => {
    expect(() => parseFlash({ ...globalFlashFixture, flash_id: "abc" })).toThrow(/flash_id/);
  });

  it("names the nested field of a wrong identification", () => {
    const raw = { ...globalFlashFixture, identification: { id: 1, matched_flash_id: "9", similarity: "x", confidence: 1 } };
    expect(() => parseFlash(raw)).toThrow(/identification\.similarity/);
  });

  it("maps a zero timestamp to null", () => {
    expect(parseFlash({ ...globalFlashFixture, timestamp: "0" }).timestamp).toBeNull();
  });
});

describe("parseFlashFeedItem", () => {
  const feedItem = {
    user_fid: 7,
    user_pfp_url: "https://pfp",
    user_username: "bob",
    cast_hash: "0xabc",
    flash: { flash_id: "5", city: "Rome", player: "bobby", timestamp: "1700000001", img: "i.png", ipfs_cid: null, image_url: null },
  };

  it("folds the user and cast onto the flash", () => {
    const flash = parseFlashFeedItem(feedItem);

    expect(flash.flash_id).toBe(5);
    expect(flash.timestamp).toBe(1700000001);
    expect(flash.farcaster_user).toEqual({ fid: 7, username: "bob", pfp_url: "https://pfp", cast_hash: "0xabc" });
  });

  it("names the nested field when the flash is malformed", () => {
    expect(() => parseFlashFeedItem({ ...feedItem, flash: { ...feedItem.flash, city: 1 } })).toThrow(/flash\.city/);
  });
});

describe("parseLeaderboard", () => {
  it("camel-cases the counts", () => {
    const entries = parseLeaderboard([{ fid: 1, username: "a", pfp_url: null, flash_count: 10, city_count: 2 }]);

    expect(entries).toEqual([{ fid: 1, username: "a", pfp_url: null, flashCount: 10, citiesCount: 2 }]);
  });

  it("throws naming the field of a wrong count", () => {
    expect(() => parseLeaderboard([{ fid: 1, username: "a", pfp_url: null, flash_count: "x", city_count: 2 }])).toThrow(/flash_count/);
  });
});

describe("hasConfidentName", () => {
  const withConfidence = (confidence: number) =>
    parseFlash({ ...globalFlashFixture, identification: { id: 1, matched_flash_id: "9", matched_flash_name: "PA_1", similarity: 1, confidence } });

  it("is true at the threshold", () => {
    expect(hasConfidentName(withConfidence(FLASH_CONFIDENCE_THRESHOLD))).toBe(true);
  });

  it("is false below the threshold", () => {
    expect(hasConfidentName(withConfidence(0.79))).toBe(false);
  });

  it("is false without an identification", () => {
    expect(hasConfidentName(parseFlash(globalFlashFixture))).toBe(false);
  });
});

describe("toFlashCard", () => {
  it("maps a global flash to a card that links to the player search", () => {
    const card = toFlashCard(parseFlash(globalFlashFixture));

    expect(card).toEqual({
      id: "42",
      flashId: 42,
      city: "Paris",
      player: "alice",
      avatarUrl: null,
      imageSrc: "https://api.flashcastr.app/i/42",
      timestampSeconds: 1700000000,
      text: "hi",
      imageHref: "/flash/42",
      playerHref: "/?search=alice",
    });
  });

  it("prefers the farcaster user for name, avatar and profile link", () => {
    const flash = parseFlashFeedItem({
      user_fid: 7,
      user_pfp_url: "https://pfp",
      user_username: "bob",
      cast_hash: "0xabc",
      flash: { flash_id: "5", city: "Rome", player: "bobby", timestamp: "1700000001", img: "i.png" },
    });

    expect(toFlashCard(flash)).toMatchObject({ player: "bob", avatarUrl: "https://pfp", playerHref: "/profile/7", text: undefined, imageSrc: "" });
  });

  it("returns null when the flash has no timestamp", () => {
    expect(toFlashCard(parseFlash({ ...globalFlashFixture, timestamp: null }))).toBeNull();
  });
});
