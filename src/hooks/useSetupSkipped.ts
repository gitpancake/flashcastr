import { useCallback, useState } from "react";

const STORAGE_KEY = "flashcastr:setup-skipped";

const readSkipped = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const writeSkipped = (isSkipped: boolean) => {
  try {
    if (isSkipped) window.localStorage.setItem(STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
};

export const useSetupSkipped = () => {
  const [isSkipped, setIsSkipped] = useState(readSkipped);

  const skip = useCallback(() => {
    writeSkipped(true);
    setIsSkipped(true);
  }, []);

  const clearSkip = useCallback(() => {
    writeSkipped(false);
    setIsSkipped(false);
  }, []);

  return { isSkipped, skip, clearSkip };
};
