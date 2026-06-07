type Listener = (online: boolean) => void;

const listeners = new Set<Listener>();
let online = typeof navigator !== "undefined" ? navigator.onLine : true;

if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    online = true;
    listeners.forEach((fn) => fn(true));
  });
  window.addEventListener("offline", () => {
    online = false;
    listeners.forEach((fn) => fn(false));
  });
}

export function isOnline(): boolean {
  return online;
}

export function onNetworkChange(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
