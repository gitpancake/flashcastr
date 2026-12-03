// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const router = { back: vi.fn(), push: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import { useKeyboardShortcuts } from "./useKeyboardShortcuts";

function press(key: string, init: KeyboardEventInit = {}, target: EventTarget = window) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

afterEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = "";
});

describe("useKeyboardShortcuts", () => {
  it("Esc with no handler does not navigate", () => {
    renderHook(() => useKeyboardShortcuts());
    press("Escape");
    expect(router.back).not.toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalled();
  });

  it("Esc calls onEscape", () => {
    const onEscape = vi.fn();
    renderHook(() => useKeyboardShortcuts({ onEscape }));
    press("Escape");
    expect(onEscape).toHaveBeenCalledOnce();
  });

  it("Esc still closes while typing in an input", () => {
    const onEscape = vi.fn();
    renderHook(() => useKeyboardShortcuts({ onEscape }));
    const input = document.createElement("input");
    document.body.appendChild(input);
    press("Escape", {}, input);
    expect(onEscape).toHaveBeenCalledOnce();
  });

  it.each(["h", "p", "g", "l", "r", "f", "s"])("Ctrl/Cmd+%s is left to the browser", (key) => {
    const keys = { [key]: vi.fn() };
    renderHook(() => useKeyboardShortcuts({ keys }));
    const ctrl = press(key, { ctrlKey: true });
    const meta = press(key, { metaKey: true });
    expect(ctrl.defaultPrevented).toBe(false);
    expect(meta.defaultPrevented).toBe(false);
    expect(keys[key]).not.toHaveBeenCalled();
  });

  it("plain letter keys trigger their action", () => {
    const keys = { g: vi.fn() };
    renderHook(() => useKeyboardShortcuts({ keys }));
    press("G");
    expect(keys.g).toHaveBeenCalledOnce();
  });

  it("plain letter keys are ignored while typing", () => {
    const keys = { g: vi.fn() };
    renderHook(() => useKeyboardShortcuts({ keys }));
    const input = document.createElement("input");
    document.body.appendChild(input);
    press("g", {}, input);
    expect(keys.g).not.toHaveBeenCalled();
  });

  it("Ctrl/Cmd+K opens search", () => {
    const onSearch = vi.fn();
    renderHook(() => useKeyboardShortcuts({ onSearch }));
    const event = press("k", { metaKey: true });
    expect(onSearch).toHaveBeenCalledOnce();
    expect(event.defaultPrevented).toBe(true);
  });

  it("? opens help", () => {
    const onHelp = vi.fn();
    renderHook(() => useKeyboardShortcuts({ onHelp }));
    press("?");
    expect(onHelp).toHaveBeenCalledOnce();
  });
});
