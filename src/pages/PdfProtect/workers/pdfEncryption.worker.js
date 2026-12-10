import createModule from "@neslinesli93/qpdf-wasm";
import {
  ERROR_CODES,
  ERROR_MESSAGES,
  QPDF_WASM_PATH,
} from "../config/pdfProtector.constants.js";

let qpdfInstancePromise = null;
const capturedOut = [];
const capturedErr = [];

function createWorkerError(code, customMessage) {
  const err = new Error(customMessage || ERROR_MESSAGES[code]);
  err.code = code;
  return err;
}

async function getQpdfInstance() {
  if (qpdfInstancePromise) {
    return qpdfInstancePromise;
  }

  qpdfInstancePromise = (async () => {
    const initQpdf =
      typeof createModule === "function" ? createModule : createModule?.default;

    if (typeof initQpdf !== "function") {
      throw createWorkerError(ERROR_CODES.WASM_LOAD_FAILED);
    }

    const wasmUrl = new URL(QPDF_WASM_PATH, self.location.origin).href;

    // Wrap console.log/error strictly during Emscripten initialization so QPDF's
    // internal stdout/stderr bindings capture output locally and NEVER log passwords.
    const origLog = console.log;
    const origErr = console.error;
    console.log = (...args) => capturedOut.push(args.join(" "));
    console.error = (...args) => capturedErr.push(args.join(" "));

    try {
      const instance = await initQpdf({
        locateFile: () => wasmUrl,
        noInitialRun: true,
      });

      try {
        instance.FS.mkdir("/work");
      } catch {
        // Directory may already exist
      }

      return instance;
    } catch (err) {
      qpdfInstancePromise = null;
      if (
        err instanceof RangeError ||
        /memory|oom|allocation/i.test(String(err?.message || ""))
      ) {
        throw createWorkerError(ERROR_CODES.MEMORY_ERROR);
      }
      throw createWorkerError(ERROR_CODES.WASM_LOAD_FAILED);
    } finally {
      console.log = origLog;
      console.error = origErr;
    }
  })();

  return qpdfInstancePromise;
}

function runQpdf(qpdf, args) {
  capturedOut.length = 0;
  capturedErr.length = 0;
  let code;
  try {
    code = qpdf.callMain(args);
  } catch (err) {
    if (
      err instanceof RangeError ||
      /memory|oom|allocation/i.test(String(err?.message || ""))
    ) {
      throw createWorkerError(ERROR_CODES.MEMORY_ERROR);
    }
    return {
      code: 2,
      out: capturedOut.join("\n"),
      err: capturedErr.join("\n"),
    };
  }
  const out = capturedOut.join("\n");
  const err = capturedErr.join("\n");
  capturedOut.length = 0;
  capturedErr.length = 0;
  return { code, out, err };
}

function safeUnlink(qpdf, filePath) {
  try {
    qpdf?.FS?.unlink(filePath);
  } catch {
    // Ignore missing temporary file
  }
}

function checkIfAlreadyEncrypted(qpdf, inPath) {
  const isEncRes = runQpdf(qpdf, ["--is-encrypted", inPath]);
  const errLower = (isEncRes.err || "").toLowerCase();
  return isEncRes.code === 0 || errLower.includes("invalid password");
}

function inspectInputPdf(qpdf, inPath) {
  if (checkIfAlreadyEncrypted(qpdf, inPath)) {
    throw createWorkerError(ERROR_CODES.ALREADY_ENCRYPTED);
  }

  const checkRes = runQpdf(qpdf, ["--check", inPath]);
  if (checkRes.code === 2) {
    throw createWorkerError(ERROR_CODES.CORRUPTED_PDF);
  }

  return {
    hasWarnings: checkRes.code === 3,
  };
}

function verifyEncryptedOutput(qpdf, outPath, userPassword, jobId, allowBenignWarning) {
  let rawBytes;
  try {
    rawBytes = qpdf.FS.readFile(outPath);
  } catch {
    throw createWorkerError(ERROR_CODES.VERIFICATION_FAILED);
  }

  if (!rawBytes || rawBytes.byteLength === 0) {
    throw createWorkerError(ERROR_CODES.VERIFICATION_FAILED);
  }

  // 1. Unauthenticated open/show-encryption MUST fail
  const noPassRes = runQpdf(qpdf, ["--show-encryption", outPath]);
  if (noPassRes.code === 0) {
    throw createWorkerError(ERROR_CODES.VERIFICATION_FAILED);
  }

  // 2. Authenticated --show-encryption MUST confirm R = 6 and AESv3 (AES-256)
  const showEncRes = runQpdf(qpdf, [
    `--password=${userPassword}`,
    "--show-encryption",
    outPath,
  ]);
  if (showEncRes.code !== 0) {
    throw createWorkerError(ERROR_CODES.VERIFICATION_FAILED);
  }

  const encReport = showEncRes.out || "";
  const isR6 = /\bR\s*=\s*6\b/.test(encReport);
  const isAesV3 =
    /stream encryption method:\s*AESv3/i.test(encReport) &&
    /string encryption method:\s*AESv3/i.test(encReport);
  const isUserPassVerified = /Supplied password is user password/i.test(
    encReport,
  );

  if (!isR6 || !isAesV3 || !isUserPassVerified) {
    throw createWorkerError(ERROR_CODES.VERIFICATION_FAILED);
  }

  // 3. Wrong password MUST be rejected
  const wrongPassword = `__WRONG_${jobId}_${Date.now()}__`;
  const wrongPassRes = runQpdf(qpdf, [
    `--password=${wrongPassword}`,
    "--check",
    outPath,
  ]);
  if (
    wrongPassRes.code !== 2 ||
    !(wrongPassRes.err || "").toLowerCase().includes("invalid password")
  ) {
    throw createWorkerError(ERROR_CODES.VERIFICATION_FAILED);
  }

  // 4. Correct user password MUST open & pass structure check
  const rightPassRes = runQpdf(qpdf, [
    `--password=${userPassword}`,
    "--check",
    outPath,
  ]);
  if (
    rightPassRes.code === 2 ||
    (rightPassRes.code === 3 && !allowBenignWarning)
  ) {
    throw createWorkerError(ERROR_CODES.VERIFICATION_FAILED);
  }

  // Copy out of Emscripten WASM heap into an independent transferable buffer
  const standaloneCopy = new Uint8Array(rawBytes.byteLength);
  standaloneCopy.set(rawBytes);
  return standaloneCopy.buffer;
}

self.onmessage = async (event) => {
  const { type, payload } = event.data || {};
  const jobId = payload?.jobId || `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const inPath = `/work/in_${jobId}.pdf`;
  const outPath = `/work/out_${jobId}.pdf`;

  let qpdf = null;

  try {
    if (type === "INSPECT") {
      const fileBuffer = payload?.fileBuffer;
      if (!fileBuffer || fileBuffer.byteLength === 0) {
        throw createWorkerError(ERROR_CODES.CORRUPTED_PDF);
      }

      self.postMessage({ type: "STAGE", payload: { stage: "loading-engine" } });
      qpdf = await getQpdfInstance();

      const inputBytes = new Uint8Array(fileBuffer);
      qpdf.FS.writeFile(inPath, inputBytes);

      self.postMessage({ type: "STAGE", payload: { stage: "validating" } });
      const inspection = inspectInputPdf(qpdf, inPath);

      self.postMessage({
        type: "INSPECT_SUCCESS",
        payload: {
          hasWarnings: inspection.hasWarnings,
        },
      });
      return;
    }

    if (type === "ENCRYPT") {
      const { fileBuffer, userPassword, ownerPassword } = payload || {};
      if (!fileBuffer || fileBuffer.byteLength === 0) {
        throw createWorkerError(ERROR_CODES.CORRUPTED_PDF);
      }
      if (!userPassword || !ownerPassword || userPassword === ownerPassword) {
        throw createWorkerError(ERROR_CODES.ENCRYPTION_FAILED);
      }

      self.postMessage({ type: "STAGE", payload: { stage: "loading-engine" } });
      qpdf = await getQpdfInstance();

      const inputBytes = new Uint8Array(fileBuffer);
      qpdf.FS.writeFile(inPath, inputBytes);

      const inspection = inspectInputPdf(qpdf, inPath);

      self.postMessage({ type: "STAGE", payload: { stage: "encrypting" } });
      const encRes = runQpdf(qpdf, [
        "--encrypt",
        `--user-password=${userPassword}`,
        `--owner-password=${ownerPassword}`,
        "--bits=256",
        "--",
        inPath,
        outPath,
      ]);

      if (encRes.code === 2 || (encRes.code === 3 && !inspection.hasWarnings)) {
        throw createWorkerError(ERROR_CODES.ENCRYPTION_FAILED);
      }

      self.postMessage({ type: "STAGE", payload: { stage: "verifying" } });
      const encryptedBuffer = verifyEncryptedOutput(
        qpdf,
        outPath,
        userPassword,
        jobId,
        inspection.hasWarnings,
      );

      self.postMessage(
        {
          type: "SUCCESS",
          payload: {
            encryptedBuffer,
          },
        },
        [encryptedBuffer],
      );
      return;
    }

    throw createWorkerError(ERROR_CODES.UNKNOWN_ERROR);
  } catch (err) {
    const code = err?.code || ERROR_CODES.UNKNOWN_ERROR;
    const message = ERROR_MESSAGES[code] || ERROR_MESSAGES[ERROR_CODES.UNKNOWN_ERROR];
    self.postMessage({
      type: "ERROR",
      payload: { code, message },
    });
  } finally {
    safeUnlink(qpdf, inPath);
    safeUnlink(qpdf, outPath);
    capturedOut.length = 0;
    capturedErr.length = 0;
  }
};
