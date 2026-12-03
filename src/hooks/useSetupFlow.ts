import { useCallback, useState } from "react";
import { useSetupSkipped } from "~/hooks/useSetupSkipped";

export function useSetupFlow(onLinked: () => void) {
  const [isOpen, setIsOpen] = useState(false);
  const { isSkipped, skip: rememberSkip, clearSkip } = useSetupSkipped();

  const open = useCallback(() => {
    clearSkip();
    setIsOpen(true);
  }, [clearSkip]);

  const skip = useCallback(() => {
    rememberSkip();
    setIsOpen(false);
  }, [rememberSkip]);

  const complete = useCallback(() => {
    clearSkip();
    onLinked();
    setIsOpen(false);
  }, [clearSkip, onLinked]);

  return { isOpen, isSkipped, open, skip, complete };
}
