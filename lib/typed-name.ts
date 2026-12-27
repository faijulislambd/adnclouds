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
