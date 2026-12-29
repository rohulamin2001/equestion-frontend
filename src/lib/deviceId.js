const DEVICE_ID_KEY = "spb_device_id";
let cachedDeviceId = "";

function generateFallbackUuid() {
  return `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Returns a persistent browser-level identifier stored in localStorage
 * so repeated logins from the same browser replace the previous session
 * instead of accumulating duplicate device entries.
 */
export function getPersistentDeviceId() {
  if (cachedDeviceId) return cachedDeviceId;
  if (typeof window === "undefined") return "";

  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (existing && existing.trim()) {
      cachedDeviceId = existing.trim().slice(0, 128);
      return cachedDeviceId;
    }

    const generated =
      typeof window.crypto?.randomUUID === "function"
        ? window.crypto.randomUUID()
        : generateFallbackUuid();
    window.localStorage.setItem(DEVICE_ID_KEY, generated);
    cachedDeviceId = generated;
    return cachedDeviceId;
  } catch {
    return "";
  }
}
