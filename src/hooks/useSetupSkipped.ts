import { useCallback, useState } from "react";

const STORAGE_KEY = "flashcastr:setup-skipped";

const readSkipped = () => typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY) === "1";

export const useSetupSkipped = () => {
  const [isSkipped, setIsSkipped] = useState(readSkipped);

  const skip = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEY, "1");
    setIsSkipped(true);
  }, []);

  const clearSkip = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setIsSkipped(false);
  }, []);

  return { isSkipped, skip, clearSkip };
};
