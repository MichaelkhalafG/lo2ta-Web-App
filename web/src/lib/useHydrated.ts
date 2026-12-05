import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/** False in the server HTML and the first client render, true once React runs: shows the no-JavaScript fallbacks. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}
