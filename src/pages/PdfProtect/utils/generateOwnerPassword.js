const OWNER_CHARSET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=";

/**
 * Generates a 32-character cryptographically secure random Owner Password
 * distinct from the user password. Never uses Math.random().
 */
export function generateOwnerPassword(userPassword = "") {
  const cryptoObj =
    typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== "function") {
    throw new Error("Secure random generator is not available in this browser.");
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const randomBytes = new Uint8Array(32);
    cryptoObj.getRandomValues(randomBytes);
    let result = "";
    for (let i = 0; i < randomBytes.length; i += 1) {
      result += OWNER_CHARSET[randomBytes[i] % OWNER_CHARSET.length];
    }
    if (result !== userPassword) {
      return result;
    }
  }

  throw new Error("Could not generate a unique owner password.");
}
