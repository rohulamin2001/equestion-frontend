import {
  ERROR_CODES,
  ERROR_MESSAGES,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  RECOMMENDED_PASSWORD_LENGTH,
} from "../config/pdfProtector.constants.js";

const COMMON_WEAK_PASSWORDS = new Set([
  "123456",
  "1234567",
  "12345678",
  "123456789",
  "1234567890",
  "01234567",
  "012345678",
  "00000000",
  "11111111",
  "22222222",
  "87654321",
  "password",
  "password1",
  "password123",
  "pass1234",
  "qwerty",
  "qwertyui",
  "qwerty123",
  "abcdefgh",
  "abc12345",
  "admin123",
  "letmein1",
  "welcome1",
  "bangladesh",
  "proshno1",
  "school12",
  "college1",
]);

const SEQUENTIAL_RUNS = [
  "01234567890",
  "09876543210",
  "abcdefghijklmnopqrstuvwxyz",
  "zyxwvutsrqponmlkjihgfedcba",
  "qwertyuiopasdfghjklzxcvbnm",
];

function hasSequentialPattern(lower) {
  if (lower.length < 4) return false;
  for (let i = 0; i <= lower.length - 4; i += 1) {
    const chunk = lower.slice(i, i + 4);
    if (SEQUENTIAL_RUNS.some((seq) => seq.includes(chunk))) {
      return true;
    }
  }
  return false;
}

function hasExcessiveRepetition(str) {
  if (/(.)\1{2,}/.test(str)) return true;
  const uniqueChars = new Set(str).size;
  return str.length >= 6 && uniqueChars <= 2;
}

function isSimpleMobilePattern(str) {
  return /^01[3-9]\d{8}$/.test(str) || /^\+?8801[3-9]\d{8}$/.test(str);
}

export function hasUnsupportedUnicodeChars(password) {
  if (!password) return false;
  // Printable ASCII (0x20 - 0x7E) only for v1 cross-viewer PDF compatibility
  return /[^\x20-\x7E]/.test(password);
}

/**
 * Evaluates password strength across length, character diversity, common patterns,
 * repetitions, sequences, and BD mobile numbers (never relies solely on char counts).
 */
export function evaluatePasswordStrength(password = "") {
  if (!password) {
    return {
      level: "weak",
      labelBn: "দুর্বল",
      score: 0,
      segments: 0,
      hasPatternWarning: false,
      warningText: "",
    };
  }

  const lower = password.toLowerCase();
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const varietyCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(
    Boolean,
  ).length;

  const isCommon = COMMON_WEAK_PASSWORDS.has(lower);
  const isRepeated = hasExcessiveRepetition(password);
  const isSequential = hasSequentialPattern(lower);
  const isPhone = isSimpleMobilePattern(password);
  const hasPatternIssue = isCommon || isRepeated || isSequential || isPhone;

  let points = 0;
  if (password.length >= MIN_PASSWORD_LENGTH) points += 1;
  if (password.length >= RECOMMENDED_PASSWORD_LENGTH) points += 2;
  if (password.length >= 16) points += 1;
  if (varietyCount >= 2) points += 1;
  if (varietyCount >= 3) points += 1;
  if (varietyCount === 4) points += 1;

  if (hasPatternIssue) {
    points = Math.min(points, 2);
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    points = Math.min(points, 1);
  }

  let level = "weak";
  let labelBn = "দুর্বল";
  let segments = 1;

  if (points >= 6 && !hasPatternIssue) {
    level = "very-strong";
    labelBn = "অত্যন্ত শক্তিশালী";
    segments = 4;
  } else if (points >= 4 && !hasPatternIssue) {
    level = "strong";
    labelBn = "শক্তিশালী";
    segments = 3;
  } else if (points >= 2 && password.length >= MIN_PASSWORD_LENGTH) {
    level = "medium";
    labelBn = "মধ্যম";
    segments = 2;
  }

  let warningText = "";
  if (isPhone) {
    warningText = "মোবাইল নম্বর Password হিসেবে ব্যবহার না করাই ভালো।";
  } else if (isCommon) {
    warningText = "এটি অতি পরিচিত Password—অন্যরা সহজে অনুমান করতে পারবে।";
  } else if (isRepeated || isSequential) {
    warningText = "একই অক্ষর বারবার বা ধারাবাহিক সংখ্যা/অক্ষর এড়িয়ে চলুন।";
  }

  return {
    level,
    labelBn,
    score: points,
    segments,
    hasPatternWarning: hasPatternIssue,
    warningText,
  };
}

/**
 * Validates User Password & Confirm Password without silently trimming whitespace.
 */
export function validatePasswordPair(password, confirmPassword) {
  if (typeof password !== "string" || password.length === 0) {
    return {
      valid: false,
      code: ERROR_CODES.PASSWORD_REQUIRED,
      message: ERROR_MESSAGES[ERROR_CODES.PASSWORD_REQUIRED],
    };
  }

  if (hasUnsupportedUnicodeChars(password)) {
    return {
      valid: false,
      code: ERROR_CODES.UNSUPPORTED_PASSWORD_CHARS,
      message: ERROR_MESSAGES[ERROR_CODES.UNSUPPORTED_PASSWORD_CHARS],
    };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      code: ERROR_CODES.WEAK_PASSWORD,
      message: `Password কমপক্ষে ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।`,
    };
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return {
      valid: false,
      code: ERROR_CODES.WEAK_PASSWORD,
      message: `Password সর্বোচ্চ ${MAX_PASSWORD_LENGTH} অক্ষরের হতে পারবে।`,
    };
  }

  const lower = password.toLowerCase();
  if (
    COMMON_WEAK_PASSWORDS.has(lower) ||
    hasExcessiveRepetition(password) ||
    isSimpleMobilePattern(password)
  ) {
    return {
      valid: false,
      code: ERROR_CODES.WEAK_PASSWORD,
      message: ERROR_MESSAGES[ERROR_CODES.WEAK_PASSWORD],
    };
  }

  if (password !== confirmPassword) {
    return {
      valid: false,
      code: ERROR_CODES.PASSWORD_MISMATCH,
      message: ERROR_MESSAGES[ERROR_CODES.PASSWORD_MISMATCH],
    };
  }

  return {
    valid: true,
    code: null,
    message: null,
    hasEdgeSpaces: password !== password.trim(),
  };
}
