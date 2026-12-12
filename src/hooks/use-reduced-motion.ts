"use client";

import { useSyncExternalStore } from "react";

/**
 * prefers-reduced-motion. Sunucuda ve hidrasyonda false döner, sonra gerçek değere geçer;
 * böylece sunucu ve istemci HTML'i uyuşur (motion'ın useReducedMotion'ı ilk karede farklı dönebiliyor).
 */
const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}
