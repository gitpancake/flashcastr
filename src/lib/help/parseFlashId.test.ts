import { describe, expect, it } from "vitest";
import { parseFlashId } from "./parseFlashId";

describe("parseFlashId", () => {
  it.each([["42", 42], ["999999999999", 999999999999]])("accepts %s", (raw, expected) => {
    expect(parseFlashId(raw)).toBe(expected);
  });

  it.each(["abc", "1e3", "0x10", "", "0", "-5", "1.5", " 7", "99999999999999999999"])(
    "rejects %j",
    (raw) => {
      expect(parseFlashId(raw)).toBeNull();
    }
  );
});
