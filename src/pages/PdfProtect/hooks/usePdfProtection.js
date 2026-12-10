import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ERROR_CODES,
  ERROR_MESSAGES,
  PROTECTION_STATES,
} from "../config/pdfProtector.constants.js";
import {
  encryptPdfWithWorker,
  inspectPdfWithWorker,
} from "../services/pdfEncryption.service.js";
import {
  buildProtectedFilename,
  triggerProtectedPdfDownload,
} from "../utils/downloadPdf.js";
import {
  evaluatePasswordStrength,
  validatePasswordPair,
} from "../utils/validatePassword.js";
import { validatePdfFile } from "../utils/validatePdf.js";

const INITIAL_STATE = {
  status: PROTECTION_STATES.IDLE,
  fileMetadata: null,
  hasSignatureHint: false,
  signatureAcknowledged: false,
  password: "",
  confirmPassword: "",
  error: null,
  outputFileName: null,
  canDownload: false,
};

export function usePdfProtection() {
  const [state, setState] = useState(INITIAL_STATE);
  const fileBufferRef = useRef(null);
  const encryptedBufferRef = useRef(null);

  const clearBuffers = useCallback(() => {
    fileBufferRef.current = null;
    encryptedBufferRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      clearBuffers();
    };
  }, [clearBuffers]);

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(state.password),
    [state.password],
  );

  const passwordValidation = useMemo(() => {
    if (!state.password && !state.confirmPassword) {
      return { valid: false, code: null, message: null };
    }
    return validatePasswordPair(state.password, state.confirmPassword);
  }, [state.password, state.confirmPassword]);

  const isProcessing = useMemo(
    () =>
      [
        PROTECTION_STATES.VALIDATING,
        PROTECTION_STATES.LOADING_ENGINE,
        PROTECTION_STATES.ENCRYPTING,
        PROTECTION_STATES.VERIFYING,
        PROTECTION_STATES.DOWNLOADING,
      ].includes(state.status),
    [state.status],
  );

  const canProtect = useMemo(() => {
    if (isProcessing) return false;
    if (!state.fileMetadata) return false;
    if (state.hasSignatureHint && !state.signatureAcknowledged) return false;
    return validatePasswordPair(state.password, state.confirmPassword).valid;
  }, [
    isProcessing,
    state.fileMetadata,
    state.hasSignatureHint,
    state.signatureAcknowledged,
    state.password,
    state.confirmPassword,
  ]);

  const handleFileSelect = useCallback(
    async (file) => {
      if (isProcessing) return;

      clearBuffers();
      setState((prev) => ({
        ...prev,
        status: PROTECTION_STATES.VALIDATING,
        fileMetadata: null,
        hasSignatureHint: false,
        signatureAcknowledged: false,
        error: null,
        outputFileName: null,
        canDownload: false,
      }));

      try {
        const validated = await validatePdfFile(file);

        // Run QPDF WASM structural + already-encrypted inspection in Web Worker
        await inspectPdfWithWorker(validated.fileBuffer, (stage) => {
          setState((prev) => ({ ...prev, status: stage }));
        });

        fileBufferRef.current = validated.fileBuffer;
        setState((prev) => {
          const isPwdValid = validatePasswordPair(
            prev.password,
            prev.confirmPassword,
          ).valid;
          return {
            ...prev,
            status: isPwdValid
              ? PROTECTION_STATES.READY
              : PROTECTION_STATES.FILE_SELECTED,
            fileMetadata: {
              name: validated.fileName,
              size: validated.fileSize,
              formattedSize: validated.formattedSize,
            },
            hasSignatureHint: validated.hasSignatureHint,
            signatureAcknowledged: false,
            error: null,
            outputFileName: buildProtectedFilename(validated.fileName),
          };
        });
      } catch (err) {
        clearBuffers();
        const code = err?.code || ERROR_CODES.UNKNOWN_ERROR;
        const message =
          err?.message || ERROR_MESSAGES[code] || ERROR_MESSAGES.UNKNOWN_ERROR;
        setState((prev) => ({
          ...prev,
          status: PROTECTION_STATES.ERROR,
          fileMetadata: null,
          hasSignatureHint: false,
          signatureAcknowledged: false,
          error: { code, message },
          outputFileName: null,
          canDownload: false,
        }));
        toast.error(message);
      }
    },
    [isProcessing, clearBuffers],
  );

  const handleRemoveFile = useCallback(() => {
    if (isProcessing) return;
    clearBuffers();
    setState((prev) => ({
      ...prev,
      status: PROTECTION_STATES.IDLE,
      fileMetadata: null,
      hasSignatureHint: false,
      signatureAcknowledged: false,
      error: null,
      outputFileName: null,
      canDownload: false,
    }));
  }, [isProcessing, clearBuffers]);

  const setPassword = useCallback((value) => {
    setState((prev) => {
      const nextStatus =
        prev.fileMetadata && fileBufferRef.current
          ? validatePasswordPair(value, prev.confirmPassword).valid
            ? PROTECTION_STATES.READY
            : PROTECTION_STATES.FILE_SELECTED
          : prev.status === PROTECTION_STATES.ERROR
            ? PROTECTION_STATES.IDLE
            : prev.status;
      return {
        ...prev,
        password: value,
        status: nextStatus,
        error: prev.status === PROTECTION_STATES.ERROR ? null : prev.error,
      };
    });
  }, []);

  const setConfirmPassword = useCallback((value) => {
    setState((prev) => {
      const nextStatus =
        prev.fileMetadata && fileBufferRef.current
          ? validatePasswordPair(prev.password, value).valid
            ? PROTECTION_STATES.READY
            : PROTECTION_STATES.FILE_SELECTED
          : prev.status === PROTECTION_STATES.ERROR
            ? PROTECTION_STATES.IDLE
            : prev.status;
      return {
        ...prev,
        confirmPassword: value,
        status: nextStatus,
        error: prev.status === PROTECTION_STATES.ERROR ? null : prev.error,
      };
    });
  }, []);

  const setSignatureAcknowledged = useCallback((checked) => {
    setState((prev) => ({
      ...prev,
      signatureAcknowledged: Boolean(checked),
    }));
  }, []);

  const handleProtectAndDownload = useCallback(async () => {
    if (isProcessing) return;

    if (!fileBufferRef.current || !state.fileMetadata) {
      setState((prev) => ({
        ...prev,
        status: PROTECTION_STATES.ERROR,
        error: {
          code: ERROR_CODES.INVALID_FILE_TYPE,
          message: ERROR_MESSAGES[ERROR_CODES.INVALID_FILE_TYPE],
        },
      }));
      return;
    }

    const pwdCheck = validatePasswordPair(state.password, state.confirmPassword);
    if (!pwdCheck.valid) {
      setState((prev) => ({
        ...prev,
        status: PROTECTION_STATES.ERROR,
        error: { code: pwdCheck.code, message: pwdCheck.message },
      }));
      toast.error(pwdCheck.message);
      return;
    }

    if (state.hasSignatureHint && !state.signatureAcknowledged) {
      toast.warning(ERROR_MESSAGES[ERROR_CODES.SIGNATURE_WARNING]);
      return;
    }

    const outputName = buildProtectedFilename(state.fileMetadata.name);

    setState((prev) => ({
      ...prev,
      status: PROTECTION_STATES.LOADING_ENGINE,
      error: null,
      canDownload: false,
    }));

    try {
      const { encryptedBuffer } = await encryptPdfWithWorker({
        fileBuffer: fileBufferRef.current,
        userPassword: state.password,
        onStageChange: (stage) => {
          setState((prev) => ({ ...prev, status: stage }));
        },
      });

      if (!encryptedBuffer || encryptedBuffer.byteLength === 0) {
        const err = new Error(ERROR_MESSAGES[ERROR_CODES.VERIFICATION_FAILED]);
        err.code = ERROR_CODES.VERIFICATION_FAILED;
        throw err;
      }

      setState((prev) => ({
        ...prev,
        status: PROTECTION_STATES.DOWNLOADING,
      }));

      triggerProtectedPdfDownload(encryptedBuffer, outputName);

      // Keep encrypted bytes only for re-download button in SuccessResult;
      // immediately release original file buffer & password strings.
      fileBufferRef.current = null;
      encryptedBufferRef.current = encryptedBuffer;

      setState((prev) => ({
        ...prev,
        status: PROTECTION_STATES.COMPLETED,
        password: "",
        confirmPassword: "",
        error: null,
        outputFileName: outputName,
        canDownload: true,
      }));

      toast.success("PDF Download শুরু হয়েছে।");
    } catch (err) {
      const code = err?.code || ERROR_CODES.ENCRYPTION_FAILED;
      const message =
        err?.message || ERROR_MESSAGES[code] || ERROR_MESSAGES.UNKNOWN_ERROR;
      setState((prev) => ({
        ...prev,
        status: PROTECTION_STATES.ERROR,
        error: { code, message },
        canDownload: false,
      }));
      toast.error(message);
    }
  }, [
    isProcessing,
    state.fileMetadata,
    state.password,
    state.confirmPassword,
    state.hasSignatureHint,
    state.signatureAcknowledged,
  ]);

  const handleDownloadAgain = useCallback(() => {
    if (!encryptedBufferRef.current || !state.outputFileName) return;
    try {
      triggerProtectedPdfDownload(
        encryptedBufferRef.current,
        state.outputFileName,
      );
      toast.success("PDF Download শুরু হয়েছে।");
    } catch (err) {
      toast.error(
        err?.message || ERROR_MESSAGES[ERROR_CODES.DOWNLOAD_FAILED],
      );
    }
  }, [state.outputFileName]);

  const handleReset = useCallback(() => {
    if (isProcessing) return;
    clearBuffers();
    setState(INITIAL_STATE);
  }, [isProcessing, clearBuffers]);

  return {
    state,
    passwordStrength,
    passwordValidation,
    isProcessing,
    canProtect,
    handleFileSelect,
    handleRemoveFile,
    setPassword,
    setConfirmPassword,
    setSignatureAcknowledged,
    handleProtectAndDownload,
    handleDownloadAgain,
    handleReset,
  };
}
