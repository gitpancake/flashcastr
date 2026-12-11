// @vitest-environment jsdom
import * as Sentry from "@sentry/nextjs";
import { cleanup, render } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import RouteError from "./error";

vi.mock("@sentry/nextjs", () => ({
  captureException: vi.fn(),
}));

const mockCaptureException = vi.mocked(Sentry.captureException);

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("route error boundary", () => {
  it("reports the caught error to Sentry once", () => {
    const error = new Error("render failed");

    render(<RouteError error={error} reset={vi.fn()} />);

    expect(mockCaptureException).toHaveBeenCalledTimes(1);
    expect(mockCaptureException).toHaveBeenCalledWith(error);
  });

  it("still offers a retry", () => {
    const { getByRole } = render(<RouteError error={new Error("x")} reset={vi.fn()} />);

    expect(getByRole("button", { name: "RETRY" })).toBeTruthy();
  });
});
