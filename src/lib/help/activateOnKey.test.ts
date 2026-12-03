import { describe, expect, it, vi } from "vitest";
import { activateOnKey } from "./activateOnKey";

describe("activateOnKey", () => {
  it.each(["Enter", " "])("runs the handler on %j and prevents default", (key) => {
    const handler = vi.fn();
    const preventDefault = vi.fn();
    activateOnKey(handler)({ key, preventDefault } as never);
    expect(handler).toHaveBeenCalledOnce();
    expect(preventDefault).toHaveBeenCalledOnce();
  });

  it("ignores other keys", () => {
    const handler = vi.fn();
    activateOnKey(handler)({ key: "a", preventDefault: vi.fn() } as never);
    expect(handler).not.toHaveBeenCalled();
  });
});
