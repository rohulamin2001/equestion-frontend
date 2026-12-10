import {
  ERROR_CODES,
  ERROR_MESSAGES,
} from "../config/pdfProtector.constants.js";

/**
 * Builds the protected output filename without duplicating `-protected`.
 */
export function buildProtectedFilename(originalFilename = "document.pdf") {
  const cleanName = String(originalFilename || "document.pdf").trim();
  const base = cleanName.replace(/\.pdf$/i, "");
  const safeBase = base || "document";
  if (/-protected$/i.test(safeBase)) {
    return `${safeBase}.pdf`;
  }
  return `${safeBase}-protected.pdf`;
}

/**
 * Triggers browser file download from an encrypted PDF ArrayBuffer/Uint8Array
 * and cleans up the Object URL safely.
 */
export function triggerProtectedPdfDownload(encryptedBuffer, outputFilename) {
  if (!encryptedBuffer || encryptedBuffer.byteLength === 0) {
    const err = new Error(ERROR_MESSAGES[ERROR_CODES.DOWNLOAD_FAILED]);
    err.code = ERROR_CODES.DOWNLOAD_FAILED;
    throw err;
  }

  try {
    const blob = new Blob([encryptedBuffer], { type: "application/pdf" });
    const objectUrl = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = outputFilename || "protected-document.pdf";
    anchor.rel = "noopener";
    anchor.style.display = "none";

    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    // Delay revocation slightly so mobile browsers and slower WebViews complete handoff
    setTimeout(() => {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // Ignore cleanup errors
      }
    }, 10_000);

    return true;
  } catch {
    const err = new Error(ERROR_MESSAGES[ERROR_CODES.DOWNLOAD_FAILED]);
    err.code = ERROR_CODES.DOWNLOAD_FAILED;
    throw err;
  }
}
