export const MAX_FILE_SIZE_MB = 30;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const MIN_PASSWORD_LENGTH = 8;
export const RECOMMENDED_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 128;
export const PDF_HEADER_SCAN_BYTES = 1024;
export const QPDF_WASM_PATH = "/wasm/qpdf.wasm";
export const WORKER_TIMEOUT_MS = 90_000;

export const ERROR_CODES = {
  INVALID_FILE_TYPE: "INVALID_FILE_TYPE",
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  INVALID_PDF_SIGNATURE: "INVALID_PDF_SIGNATURE",
  CORRUPTED_PDF: "CORRUPTED_PDF",
  ALREADY_ENCRYPTED: "ALREADY_ENCRYPTED",
  PASSWORD_REQUIRED: "PASSWORD_REQUIRED",
  PASSWORD_MISMATCH: "PASSWORD_MISMATCH",
  WEAK_PASSWORD: "WEAK_PASSWORD",
  UNSUPPORTED_PASSWORD_CHARS: "UNSUPPORTED_PASSWORD_CHARS",
  WASM_LOAD_FAILED: "WASM_LOAD_FAILED",
  WORKER_FAILED: "WORKER_FAILED",
  MEMORY_ERROR: "MEMORY_ERROR",
  ENCRYPTION_FAILED: "ENCRYPTION_FAILED",
  VERIFICATION_FAILED: "VERIFICATION_FAILED",
  SIGNATURE_WARNING: "SIGNATURE_WARNING",
  DOWNLOAD_FAILED: "DOWNLOAD_FAILED",
  JOB_IN_PROGRESS: "JOB_IN_PROGRESS",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
};

export const ERROR_MESSAGES = {
  [ERROR_CODES.INVALID_FILE_TYPE]: "শুধুমাত্র PDF ফাইল নির্বাচন করুন।",
  [ERROR_CODES.FILE_TOO_LARGE]:
    "ফাইলের সাইজ ৩০ MB-এর বেশি। অনুগ্রহ করে ৩০ MB বা তার কম সাইজের PDF নির্বাচন করুন।",
  [ERROR_CODES.INVALID_PDF_SIGNATURE]: "নির্বাচিত ফাইলটি বৈধ PDF নয়।",
  [ERROR_CODES.CORRUPTED_PDF]:
    "PDF ফাইলটি ক্ষতিগ্রস্ত বা সঠিকভাবে পড়া যাচ্ছে না।",
  [ERROR_CODES.ALREADY_ENCRYPTED]:
    "এই PDF ফাইলটি আগে থেকেই Password Protected। প্রথম সংস্করণে আগে থেকে সুরক্ষিত PDF পুনরায় সুরক্ষিত করা সমর্থিত নয়। Original PDF ব্যবহার করুন।",
  [ERROR_CODES.PASSWORD_REQUIRED]: "অনুগ্রহ করে একটি Password দিন।",
  [ERROR_CODES.PASSWORD_MISMATCH]: "Password দুটি মিলছে না।",
  [ERROR_CODES.WEAK_PASSWORD]:
    "আরও শক্তিশালী Password ব্যবহার করুন (কমপক্ষে ৮ অক্ষর এবং সহজ অনুমানযোগ্য নয়)।",
  [ERROR_CODES.UNSUPPORTED_PASSWORD_CHARS]:
    "প্রথম সংস্করণে Password-এ শুধুমাত্র ইংরেজি অক্ষর (A-Z, a-z), সংখ্যা (0-9) এবং সাধারণ Symbol ব্যবহার করুন। বাংলা বা অন্য Unicode অক্ষর আপাতত সমর্থিত নয়।",
  [ERROR_CODES.WASM_LOAD_FAILED]: "Encryption Engine লোড করা যায়নি।",
  [ERROR_CODES.WORKER_FAILED]: "PDF প্রসেসিংয়ের সময় সমস্যা হয়েছে।",
  [ERROR_CODES.MEMORY_ERROR]:
    "আপনার ডিভাইসে PDF প্রসেস করার জন্য পর্যাপ্ত Memory পাওয়া যাচ্ছে না।",
  [ERROR_CODES.ENCRYPTION_FAILED]: "PDF সুরক্ষিত করা সম্ভব হয়নি।",
  [ERROR_CODES.VERIFICATION_FAILED]: "সুরক্ষিত PDF যাচাই করা যায়নি।",
  [ERROR_CODES.SIGNATURE_WARNING]:
    "এই PDF-এ Digital Signature থাকতে পারে। Password যুক্ত করলে Signature-এর বৈধতা নষ্ট হতে পারে।",
  [ERROR_CODES.DOWNLOAD_FAILED]: "PDF Download শুরু করা যায়নি।",
  [ERROR_CODES.JOB_IN_PROGRESS]:
    "একটি PDF প্রসেসিং চলছে। অনুগ্রহ করে শেষ হওয়া পর্যন্ত অপেক্ষা করুন।",
  [ERROR_CODES.UNKNOWN_ERROR]: "অপ্রত্যাশিত সমস্যা হয়েছে। আবার চেষ্টা করুন।",
};

export const PROTECTION_STATES = {
  IDLE: "idle",
  VALIDATING: "validating",
  FILE_SELECTED: "file-selected",
  READY: "ready",
  LOADING_ENGINE: "loading-engine",
  ENCRYPTING: "encrypting",
  VERIFYING: "verifying",
  COMPLETED: "completed",
  DOWNLOADING: "downloading",
  ERROR: "error",
};

export const PROCESSING_STAGE_LABELS = {
  [PROTECTION_STATES.VALIDATING]: "PDF যাচাই করা হচ্ছে...",
  [PROTECTION_STATES.LOADING_ENGINE]: "Encryption Engine প্রস্তুত করা হচ্ছে...",
  [PROTECTION_STATES.ENCRYPTING]: "PDF সুরক্ষিত করা হচ্ছে (AES-256)...",
  [PROTECTION_STATES.VERIFYING]: "Encrypted PDF যাচাই করা হচ্ছে...",
  [PROTECTION_STATES.DOWNLOADING]: "Download প্রস্তুত করা হচ্ছে...",
};
