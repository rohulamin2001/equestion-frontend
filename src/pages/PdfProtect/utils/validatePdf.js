import {
  ERROR_CODES,
  ERROR_MESSAGES,
  MAX_FILE_SIZE_BYTES,
  PDF_HEADER_SCAN_BYTES,
} from "../config/pdfProtector.constants.js";

function createValidationError(code, customMessage) {
  const err = new Error(customMessage || ERROR_MESSAGES[code]);
  err.code = code;
  return err;
}

/**
 * Formats byte sizes for human-readable Bengali/English UI display.
 */
export function formatPdfFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(2)} MB`;
  }
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
}

/**
 * Checks whether the first 1024 bytes contain the `%PDF-` header signature.
 */
export function hasPdfHeaderSignature(bytes) {
  if (!bytes || bytes.length < 5) return false;
  const limit = Math.min(bytes.length, PDF_HEADER_SCAN_BYTES);
  const decoder = new TextDecoder("latin1");
  const headText = decoder.decode(bytes.subarray(0, limit));
  return headText.includes("%PDF-");
}

/**
 * Scans header/trailer byte slices for common PDF digital signature markers.
 * Note: This is a heuristic pre-check; some linearized/compressed object streams
 * may hide signature dictionaries inside compressed objects.
 */
export function detectDigitalSignatureHint(bytes) {
  if (!bytes || bytes.length === 0) return false;
  const decoder = new TextDecoder("latin1");
  const headSlice = decoder.decode(bytes.subarray(0, Math.min(bytes.length, 65536)));
  const tailStart = Math.max(0, bytes.length - 262144);
  const tailSlice = decoder.decode(bytes.subarray(tailStart));
  const combined = `${headSlice}\n${tailSlice}`;
  return (
    /\/ByteRange\s*\[/i.test(combined) ||
    /\/SubFilter\s*\/(?:adbe\.pkcs7|ETSI\.CAdES|Adobe\.PPKLite)/i.test(combined) ||
    /\/FT\s*\/Sig\b/i.test(combined)
  );
}

/**
 * Performs synchronous + signature-level validation on a File object before
 * passing its bytes to the QPDF WASM worker for full structural validation.
 */
export async function validatePdfFile(file) {
  if (!file) {
    throw createValidationError(ERROR_CODES.INVALID_FILE_TYPE);
  }

  const fileName = String(file.name || "").trim();
  const hasPdfExtension = /\.pdf$/i.test(fileName);
  if (!hasPdfExtension) {
    throw createValidationError(ERROR_CODES.INVALID_FILE_TYPE);
  }

  if (file.size <= 0) {
    throw createValidationError(ERROR_CODES.CORRUPTED_PDF);
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw createValidationError(ERROR_CODES.FILE_TOO_LARGE);
  }

  const headBuffer = await file
    .slice(0, Math.min(file.size, PDF_HEADER_SCAN_BYTES))
    .arrayBuffer();
  const headBytes = new Uint8Array(headBuffer);
  if (!hasPdfHeaderSignature(headBytes)) {
    throw createValidationError(ERROR_CODES.INVALID_PDF_SIGNATURE);
  }

  // Read full bytes for worker inspection and signature hint scan
  const fullBuffer = await file.arrayBuffer();
  const fullBytes = new Uint8Array(fullBuffer);
  const hasSignatureHint = detectDigitalSignatureHint(fullBytes);

  return {
    fileBuffer: fullBuffer,
    fileName,
    fileSize: file.size,
    formattedSize: formatPdfFileSize(file.size),
    hasSignatureHint,
  };
}
