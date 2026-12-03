"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type ParamValue = string | number | null;

function parseParam<T extends ParamValue>(raw: string | null, defaultValue: T): T {
  if (raw === null || raw === "") return defaultValue;
  if (typeof defaultValue !== "number") return raw as T;
  const parsed = Number(raw);
  return (Number.isNaN(parsed) ? defaultValue : parsed) as T;
}

export function useUrlParam<T extends ParamValue>(key: string, defaultValue: T): [T, (next: T) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = parseParam(searchParams.get(key), defaultValue);

  const setValue = useCallback(
    (next: T) => {
      const params = new URLSearchParams(window.location.search);
      if (next === defaultValue || next === null) params.delete(key);
      else params.set(key, String(next));
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [defaultValue, key, pathname, router]
  );

  return [value, setValue];
}
