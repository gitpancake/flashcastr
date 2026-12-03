import { beforeEach, describe, expect, it, vi } from "vitest";
import { unifiedFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";

vi.mock("~/lib/api.flashcastr.app/globalFlashes", () => ({
  unifiedFlashesApi: { getUnifiedFlash: vi.fn() },
}));
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T,>(fn: T) => fn,
}));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

import { parseFlash } from "~/lib/flash";
import FlashPage from "~/app/flash/[id]/page";
import FlashOverlay from "~/components/organism/FlashOverlay";
import FlashPageClient from "~/app/flash/[id]/FlashPageClient";
import InterceptedFlashPage from "./page";
import ModalDefault from "../../default";
import ModalCatchAll from "../../[...catchAll]/page";

const flash = parseFlash({
  flash_id: "7",
  city: "Paris",
  player: "alice",
  timestamp: "1700000000",
  farcaster_user: null,
});

type DetailElement = { type: unknown; props: { flash: unknown; timeAgo: string } };

describe("flash routes", () => {
  beforeEach(() => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockReset();
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue(flash as never);
  });

  it("direct and intercepted loads render the same flash", async () => {
    const params = Promise.resolve({ id: "7" });
    const direct = (await FlashPage({ params })) as unknown as DetailElement;
    const intercepted = (await InterceptedFlashPage({ params })) as unknown as DetailElement;

    expect(intercepted.props.flash).toEqual(direct.props.flash);
    expect(intercepted.props.timeAgo).toBe(direct.props.timeAgo);
  });

  it("renders the direct load as a full page and the intercepted load as an overlay", async () => {
    const params = Promise.resolve({ id: "7" });
    const direct = (await FlashPage({ params })) as unknown as DetailElement;
    const intercepted = (await InterceptedFlashPage({ params })) as unknown as DetailElement;

    expect(direct.type).toBe(FlashPageClient);
    expect(intercepted.type).toBe(FlashOverlay);
  });

  it("404s the intercepted load for an unknown flash", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue(null as never);
    await expect(InterceptedFlashPage({ params: Promise.resolve({ id: "7" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("renders nothing in the modal slot when no flash is open", () => {
    expect(ModalDefault()).toBeNull();
  });

  it("clears the modal slot on soft navigation to any other url", () => {
    expect(ModalCatchAll()).toBeNull();
  });
});
