"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function useTabSearchParam<T extends string>(
  validTabs: readonly T[],
  defaultTab: T,
  paramName = "tab",
): [T, (nextTab: string) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const raw = searchParams.get(paramName) as T | null;
  const activeTab: T = raw && validTabs.includes(raw) ? raw : defaultTab;

  const setTab = useCallback(
    (value: string) => {
      const next = validTabs.includes(value as T) ? (value as T) : defaultTab;
      const params = new URLSearchParams(searchParams.toString());
      if (next === defaultTab) {
        params.delete(paramName);
      } else {
        params.set(paramName, next);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [validTabs, defaultTab, paramName, searchParams, router, pathname],
  );

  return [activeTab, setTab];
}
