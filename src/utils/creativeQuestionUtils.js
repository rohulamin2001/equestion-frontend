export const CREATIVE_PART_META = [
  {
    id: "A",
    key: "cognitiveA",
    label: "ক",
    title4: "জ্ঞানমূলক",
    title3: "ক নং প্রশ্ন",
    defaultMarks4: 1,
    defaultMarks3: 2,
  },
  {
    id: "B",
    key: "cognitiveB",
    label: "খ",
    title4: "অনুধাবনমূলক",
    title3: "খ নং প্রশ্ন",
    defaultMarks4: 2,
    defaultMarks3: 4,
  },
  {
    id: "C",
    key: "cognitiveC",
    label: "গ",
    title4: "প্রয়োগমূলক",
    title3: "গ নং প্রশ্ন",
    defaultMarks4: 3,
    defaultMarks3: 4,
  },
  {
    id: "D",
    key: "cognitiveD",
    label: "ঘ",
    title4: "উচ্চতর চিন্তাদক্ষতা",
    title3: "",
    defaultMarks4: 4,
    defaultMarks3: 0,
  },
];

export function getCreativePartCount(creativeData) {
  return Number(creativeData?.partCount) === 3 ? 3 : 4;
}

export function getCreativePresetMarks(partCount) {
  return Number(partCount) === 3
    ? { A: 2, B: 4, C: 4, D: 0 }
    : { A: 1, B: 2, C: 3, D: 4 };
}

/**
 * Returns normalized active creative sub-questions for rendering/printing/editing.
 * Never returns `cognitiveD` for 3-part questions or empty trailing slots unless `includeEmpty` is true.
 */
export function getCreativeSubQuestions(creativeData, options = {}) {
  const { includeEmpty = false } = options;
  const partCount = getCreativePartCount(creativeData);
  const rawSubs = creativeData?.subQuestions || {};
  const activeMeta =
    partCount === 3 ? CREATIVE_PART_META.slice(0, 3) : CREATIVE_PART_META;

  return activeMeta
    .map((meta) => {
      const raw = rawSubs[meta.key] || {};
      const defaultMarks =
        partCount === 3 ? meta.defaultMarks3 : meta.defaultMarks4;
      const parsedMark = Number(raw.marks);
      const marks =
        Number.isFinite(parsedMark) && parsedMark > 0
          ? parsedMark
          : defaultMarks;
      const text = raw.text || "";
      const answer = raw.answer || "";

      if (!includeEmpty && !text && !answer) return null;

      return {
        id: meta.id,
        key: meta.key,
        label: meta.label,
        title: partCount === 3 ? meta.title3 : meta.title4,
        defaultMarks,
        text,
        answer,
        marks,
      };
    })
    .filter(Boolean);
}

/**
 * Computes total marks for a Creative question across its active 3 or 4 parts.
 */
export function getCreativeTotalMarks(creativeData) {
  const parts = getCreativeSubQuestions(creativeData, { includeEmpty: true });
  const total = parts.reduce((sum, part) => sum + (Number(part.marks) || 0), 0);
  return total > 0 ? total : 10;
}

/**
 * Formats a number in Bangla digits.
 */
export function toBanglaDigits(value) {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(value ?? "")
    .split("")
    .map((ch) => (ch >= "0" && ch <= "9" ? digits[Number(ch)] : ch))
    .join("");
}
