import { useCallback, useState } from "react";

export function useSetupFlow(onLinked: () => void) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const complete = useCallback(() => {
    onLinked();
    setIsOpen(false);
  }, [onLinked]);

  return { isOpen, open, skip: close, complete };
}
