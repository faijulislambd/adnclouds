import { useSyncExternalStore } from "react";

/* The name being typed in a domain search, for the 3D globe's tiles. It lives only while the page is open. */
let name = "";
const listeners = new Set<() => void>();

export function setTypedName(value: string) {
  name = value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(".")[0].replace(/[^a-z0-9-]/g, "").slice(0, 63);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useTypedName = () => useSyncExternalStore(subscribe, () => name, () => "");

/* What is typed in the domain search, exactly as typed. Every search on the page shows the same text,
   so a name typed in the hero is already there in later chapters. */
let query = "";
const queryListeners = new Set<() => void>();
export function setDomainQuery(value: string) {
  query = value.slice(0, 300);
  queryListeners.forEach((l) => l());
  setTypedName(value);
}
const subscribeQuery = (l: () => void) => {
  queryListeners.add(l);
  return () => queryListeners.delete(l);
};
export const useDomainQuery = () => useSyncExternalStore(subscribeQuery, () => query, () => "");
