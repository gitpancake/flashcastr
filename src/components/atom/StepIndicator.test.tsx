// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { StepIndicator } from "./StepIndicator";

describe("StepIndicator", () => {
  afterEach(cleanup);

  it("names the current stage out of the total", () => {
    render(<StepIndicator current={2} labels={["SIGN IN", "USERNAME", "APPROVE", "DONE"]} />);

    expect(screen.getByText("STEP 2 OF 4: USERNAME")).toBeTruthy();
  });

  it("exposes progress to assistive tech", () => {
    render(<StepIndicator current={3} labels={["SIGN IN", "USERNAME", "APPROVE", "DONE"]} />);

    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("3");
    expect(bar.getAttribute("aria-valuemax")).toBe("4");
    expect(bar.getAttribute("aria-valuetext")).toBe("Step 3 of 4: APPROVE");
  });
});
