import {
  ERROR_CODES,
  ERROR_MESSAGES,
  PROTECTION_STATES,
  WORKER_TIMEOUT_MS,
} from "../config/pdfProtector.constants.js";
import { generateOwnerPassword } from "../utils/generateOwnerPassword.js";

let isEncryptionJobRunning = false;

function mapStageToState(stage) {
  if (stage === "loading-engine") return PROTECTION_STATES.LOADING_ENGINE;
  if (stage === "validating") return PROTECTION_STATES.VALIDATING;
  if (stage === "encrypting") return PROTECTION_STATES.ENCRYPTING;
  if (stage === "verifying") return PROTECTION_STATES.VERIFYING;
  return PROTECTION_STATES.ENCRYPTING;
}

function createServiceError(code, customMessage) {
  const err = new Error(customMessage || ERROR_MESSAGES[code] || ERROR_MESSAGES.UNKNOWN_ERROR);
  err.code = code;
  return err;
}

/**
 * Inspects a PDF buffer inside an isolated Web Worker using QPDF WASM
 * to detect corruption or pre-existing password encryption.
 */
export async function inspectPdfWithWorker(fileBuffer, onStageChange) {
  if (isEncryptionJobRunning) {
    throw createServiceError(ERROR_CODES.JOB_IN_PROGRESS);
  }
  if (!fileBuffer || fileBuffer.byteLength === 0) {
    throw createServiceError(ERROR_CODES.CORRUPTED_PDF);
  }

  isEncryptionJobRunning = true;
  let worker = null;
  let timeoutId = null;

  // Clone buffer before transferring so caller retains its own buffer if needed
  const bufferCopy = fileBuffer.slice(0);
  const jobId = `inspect_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  try {
    return await new Promise((resolve, reject) => {
      try {
        worker = new Worker(
          new URL("../workers/pdfEncryption.worker.js", import.meta.url),
          { type: "module" },
        );
      } catch {
        reject(createServiceError(ERROR_CODES.WORKER_FAILED));
        return;
      }

      timeoutId = setTimeout(() => {
        reject(createServiceError(ERROR_CODES.WORKER_FAILED));
      }, WORKER_TIMEOUT_MS);

      worker.onmessage = (event) => {
        const { type, payload } = event.data || {};
        if (type === "STAGE") {
          if (onStageChange) onStageChange(mapStageToState(payload?.stage));
          return;
        }
        if (type === "INSPECT_SUCCESS") {
          resolve({ hasWarnings: Boolean(payload?.hasWarnings) });
          return;
        }
        if (type === "ERROR") {
          reject(
            createServiceError(
              payload?.code || ERROR_CODES.UNKNOWN_ERROR,
              payload?.message,
            ),
          );
        }
      };

      worker.onerror = () => {
        reject(createServiceError(ERROR_CODES.WORKER_FAILED));
      };

      worker.postMessage(
        {
          type: "INSPECT",
          payload: {
            jobId,
            fileBuffer: bufferCopy,
          },
        },
        [bufferCopy],
      );
    });
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
    if (worker) {
      try {
        worker.terminate();
      } catch {
        // Ignore termination errors
      }
    }
    isEncryptionJobRunning = false;
  }
}

/**
 * Encrypts a PDF buffer using AES-256 (R=6) via QPDF WASM inside a dedicated Web Worker.
 * Generates a fresh cryptographically secure Owner Password per job, performs mandatory
 * output verification, and terminates the worker immediately upon completion.
 */
export async function encryptPdfWithWorker({
  fileBuffer,
  userPassword,
  onStageChange,
}) {
  if (isEncryptionJobRunning) {
    throw createServiceError(ERROR_CODES.JOB_IN_PROGRESS);
  }
  if (!fileBuffer || fileBuffer.byteLength === 0) {
    throw createServiceError(ERROR_CODES.CORRUPTED_PDF);
  }
  if (!userPassword) {
    throw createServiceError(ERROR_CODES.PASSWORD_REQUIRED);
  }

  let ownerPassword = generateOwnerPassword(userPassword);
  isEncryptionJobRunning = true;

  let worker = null;
  let timeoutId = null;

  // Transfer an independent copy so caller's source buffer stays intact if retry is needed
  const transferableBuffer = fileBuffer.slice(0);
  const jobId = `enc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  try {
    return await new Promise((resolve, reject) => {
      try {
        worker = new Worker(
          new URL("../workers/pdfEncryption.worker.js", import.meta.url),
          { type: "module" },
        );
      } catch {
        reject(createServiceError(ERROR_CODES.WORKER_FAILED));
        return;
      }

      timeoutId = setTimeout(() => {
        reject(createServiceError(ERROR_CODES.WORKER_FAILED));
      }, WORKER_TIMEOUT_MS);

      worker.onmessage = (event) => {
        const { type, payload } = event.data || {};
        if (type === "STAGE") {
          if (onStageChange) onStageChange(mapStageToState(payload?.stage));
          return;
        }
        if (type === "SUCCESS") {
          resolve({
            encryptedBuffer: payload?.encryptedBuffer,
          });
          return;
        }
        if (type === "ERROR") {
          reject(
            createServiceError(
              payload?.code || ERROR_CODES.ENCRYPTION_FAILED,
              payload?.message,
            ),
          );
        }
      };

      worker.onerror = () => {
        reject(createServiceError(ERROR_CODES.WORKER_FAILED));
      };

      worker.postMessage(
        {
          type: "ENCRYPT",
          payload: {
            jobId,
            fileBuffer: transferableBuffer,
            userPassword,
            ownerPassword,
          },
        },
        [transferableBuffer],
      );
    });
  } finally {
    ownerPassword = null;
    if (timeoutId) clearTimeout(timeoutId);
    if (worker) {
      try {
        worker.terminate();
      } catch {
        // Ignore termination errors
      }
    }
    isEncryptionJobRunning = false;
  }
}
