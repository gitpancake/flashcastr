import type { KeyboardEvent } from "react";

export function activateOnKey(handler: () => void) {
  return (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    handler();
  };
}
