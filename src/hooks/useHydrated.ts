import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const prerenderSnapshot = () => false;

// The static pages only know the pathname. Components that read the guest's
// query or fragment must match that HTML until React attaches in the browser.
export function useHydrated() {
  return useSyncExternalStore(subscribe, clientSnapshot, prerenderSnapshot);
}
