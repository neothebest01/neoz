import { useCallback, useSyncExternalStore } from "react";

export function useMedia(query: string, serverValue = false) {
  const subscribe = useCallback((change: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, [query]);

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}
