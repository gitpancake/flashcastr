// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("~/components/providers/FrameProvider", () => ({ useFrame: vi.fn() }));
vi.mock("next-auth/react", () => ({ useSession: vi.fn() }));
vi.mock("~/hooks/api.flashcastr.app/useGetUser", () => ({ useGetUser: vi.fn() }));
vi.mock("~/lib/constants", () => ({ FEATURES: { ADMIN_FID: 99 } }));

import { useSession } from "next-auth/react";
import { useFrame } from "~/components/providers/FrameProvider";
import { useGetUser } from "~/hooks/api.flashcastr.app/useGetUser";
import { useViewer } from "./useViewer";

function setup({
  frame = { status: "absent", context: undefined } as object,
  session = { status: "unauthenticated", data: null } as object,
  linked = [] as object[] | undefined,
} = {}) {
  vi.mocked(useFrame).mockReturnValue(frame as ReturnType<typeof useFrame>);
  vi.mocked(useSession).mockReturnValue(session as ReturnType<typeof useSession>);
  vi.mocked(useGetUser).mockReturnValue({ data: linked } as ReturnType<typeof useGetUser>);
}

describe("useViewer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("is loading while the frame is loading", () => {
    setup({ frame: { status: "loading", context: undefined } });
    expect(renderHook(() => useViewer()).result.current.status).toBe("loading");
  });

  it("is loading while the session is loading", () => {
    setup({ session: { status: "loading", data: null } });
    expect(renderHook(() => useViewer()).result.current.status).toBe("loading");
  });

  it("is anonymous in a plain browser with no session", () => {
    setup();
    const viewer = renderHook(() => useViewer()).result.current;
    expect(viewer.status).toBe("anonymous");
    expect(viewer.fid).toBeUndefined();
    expect(viewer.isAdmin).toBe(false);
    expect(viewer.isLinked).toBe(false);
  });

  it("takes identity from the frame context inside Farcaster", () => {
    setup({ frame: { status: "ready", context: { user: { fid: 5, username: "ann", pfpUrl: "http://p" } } } });
    const viewer = renderHook(() => useViewer()).result.current;
    expect(viewer).toMatchObject({ status: "ready", fid: 5, username: "ann", avatarUrl: "http://p", isAuthenticated: false });
  });

  it("prefers the session fid and marks the viewer authenticated", () => {
    setup({ session: { status: "authenticated", data: { user: { fid: 7 } } } });
    const viewer = renderHook(() => useViewer()).result.current;
    expect(viewer).toMatchObject({ status: "ready", fid: 7, isAuthenticated: true });
  });

  it("does not borrow frame profile details for a different session fid", () => {
    setup({
      frame: { status: "ready", context: { user: { fid: 5, username: "ann", pfpUrl: "http://p" } } },
      session: { status: "authenticated", data: { user: { fid: 7 } } },
    });
    const viewer = renderHook(() => useViewer()).result.current;
    expect(viewer.username).toBeUndefined();
    expect(viewer.avatarUrl).toBeUndefined();
  });

  it("is admin only for the admin fid", () => {
    setup({ session: { status: "authenticated", data: { user: { fid: 99 } } } });
    expect(renderHook(() => useViewer()).result.current.isAdmin).toBe(true);
    setup({ session: { status: "authenticated", data: { user: { fid: 98 } } } });
    expect(renderHook(() => useViewer()).result.current.isAdmin).toBe(false);
  });

  it("is linked when the app has a user for the fid", () => {
    setup({ session: { status: "authenticated", data: { user: { fid: 7 } } }, linked: [{ fid: 7, username: "ann" }] });
    const viewer = renderHook(() => useViewer()).result.current;
    expect(viewer.isLinked).toBe(true);
    expect(viewer.username).toBe("ann");
  });
});
