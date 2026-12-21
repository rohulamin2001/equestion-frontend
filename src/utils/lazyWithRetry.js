import { lazy } from "react";

const RETRY_FLAG_PREFIX = "spb_chunk_reload_";

/**
 * Wraps React.lazy() so a stale chunk error after a deployment triggers at most
 * one safe full-page reload instead of leaving users on a blank screen.
 */
export function lazyWithRetry(importFn, chunkKey = "default") {
  return lazy(async () => {
    const storageKey = `${RETRY_FLAG_PREFIX}${chunkKey}`;
    try {
      const mod = await importFn();
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        // Ignore storage restrictions
      }
      return mod;
    } catch (error) {
      let alreadyRetried;
      try {
        alreadyRetried = sessionStorage.getItem(storageKey) === "1";
      } catch {
        alreadyRetried = true;
      }

      if (!alreadyRetried && typeof window !== "undefined") {
        try {
          sessionStorage.setItem(storageKey, "1");
        } catch {
          // Ignore storage restrictions
        }
        window.location.reload();
        return new Promise(() => {});
      }

      throw error;
    }
  });
}
