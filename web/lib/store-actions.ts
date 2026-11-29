import { INITIAL_STATE } from "./seed-data";
import type { SusuState } from "./types";

let cachedState: SusuState = INITIAL_STATE;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function subscribeStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getServerSnapshot(): SusuState {
  return INITIAL_STATE;
}

export function getClientSnapshot(): SusuState {
  return cachedState;
}

export function commitState(next: SusuState) {
  cachedState = next;
  notify();
}
