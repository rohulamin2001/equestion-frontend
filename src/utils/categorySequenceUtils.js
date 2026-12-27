import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  getCategoryDisplayName,
} from "@/constants/categories";

export const BN_OPTION_LETTERS = [
  "ক",
  "খ",
  "গ",
  "ঘ",
  "ঙ",
  "চ",
  "ছ",
  "জ",
  "ঝ",
  "ঞ",
  "ট",
];

export const MAX_OR_OPTIONS_PER_SLOT = 10;

export function getOptionLetter(optionIdx = 0) {
  return BN_OPTION_LETTERS[optionIdx] || String(optionIdx + 1);
}

/**
 * Returns the ordered array of alternative OR category keys for a slot
 * (excluding `primary`), handling both new `orOptions` and legacy `orWith`.
 */
export function getSlotOrOptions(slot) {
  if (!slot) return [];
  if (Array.isArray(slot.orOptions) && slot.orOptions.length > 0) {
    return slot.orOptions
      .filter((c) => typeof c === "string" && c.trim())
      .map((c) => c.trim());
  }
  if (typeof slot.orWith === "string" && slot.orWith.trim()) {
    return [slot.orWith.trim()];
  }
  return [];
}

/**
 * Returns all category keys in a slot: [primary, ...orOptions].
 */
export function getSlotAllCategories(slot) {
  if (!slot?.primary) return [];
  return [slot.primary, ...getSlotOrOptions(slot)];
}

/**
 * Resolves a Subject's ordered category sequence where each slot has
 * `{ primary, orWith, orOptions }`.
 * Falls back cleanly to `subject.categories` for legacy subjects.
 */
export function resolveSubjectSequence(subject) {
  if (!subject) return [];

  if (
    Array.isArray(subject.categorySequence) &&
    subject.categorySequence.length > 0
  ) {
    return subject.categorySequence
      .filter(
        (slot) => slot && typeof slot.primary === "string" && slot.primary.trim(),
      )
      .map((slot) => {
        const orOptions = getSlotOrOptions(slot);
        return {
          primary: slot.primary.trim(),
          orWith: orOptions[0] || null,
          orOptions,
        };
      });
  }

  if (Array.isArray(subject.categories) && subject.categories.length > 0) {
    const seen = new Set();
    const out = [];
    for (const raw of subject.categories) {
      const cat = typeof raw === "string" ? raw.trim() : "";
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        out.push({ primary: cat, orWith: null, orOptions: [] });
      }
    }
    return out;
  }

  return [];
}

/**
 * Derives deduplicated flat ordered category keys from a sequence.
 */
export function deriveCategoriesFromSequence(sequence = []) {
  if (!Array.isArray(sequence)) return [];
  const seen = new Set();
  const out = [];
  for (const slot of sequence) {
    for (const cat of getSlotAllCategories(slot)) {
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        out.push(cat);
      }
    }
  }
  return out;
}

/**
 * Adds a category to the end of a sequence (if not already present anywhere).
 */
export function addCategoryToSequence(sequence = [], catKey) {
  const key = typeof catKey === "string" ? catKey.trim() : "";
  if (!key) return Array.isArray(sequence) ? sequence : [];
  const list = Array.isArray(sequence) ? sequence : [];
  const exists = list.some((s) => getSlotAllCategories(s).includes(key));
  if (exists) return list;
  return [...list, { primary: key, orWith: null, orOptions: [] }];
}

/**
 * Removes all occurrences of a category from a sequence.
 * If a slot's `primary` is removed while alternatives exist, promotes the first remaining alternative.
 */
export function removeCategoryFromSequence(sequence = [], catKey) {
  const list = Array.isArray(sequence) ? sequence : [];
  const next = [];
  for (const slot of list) {
    const remaining = getSlotAllCategories(slot).filter((c) => c !== catKey);
    if (remaining.length === 0) continue;
    const [primary, ...orOptions] = remaining;
    next.push({
      primary,
      orWith: orOptions[0] || null,
      orOptions,
    });
  }
  return next;
}

/**
 * Moves a slot up (-1) or down (+1) in the sequence.
 */
export function moveSequenceSlot(sequence = [], index, delta) {
  const list = Array.isArray(sequence) ? [...sequence] : [];
  const target = index + delta;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) {
    return list;
  }
  const [moved] = list.splice(index, 1);
  list.splice(target, 0, moved);
  return list;
}

/**
 * Reorders option questions inside an OR slot (supports 2, 3, 4+ options).
 * Writes back normalized `optionIndex` (0 = ক, 1 = খ, 2 = গ, ...) and synced `slotRole`.
 */
export function reorderOptionsInSlot(
  questionSlots = [],
  slotIndex,
  orderedQuestionIds = [],
  fromIdx,
  toIdx,
) {
  const ids = (Array.isArray(orderedQuestionIds) ? orderedQuestionIds : []).map(
    String,
  );
  if (
    fromIdx < 0 ||
    toIdx < 0 ||
    fromIdx >= ids.length ||
    toIdx >= ids.length ||
    fromIdx === toIdx
  ) {
    return Array.isArray(questionSlots) ? questionSlots : [];
  }

  const nextOrder = [...ids];
  const [moved] = nextOrder.splice(fromIdx, 1);
  nextOrder.splice(toIdx, 0, moved);

  const idSet = new Set(nextOrder);
  const kept = (Array.isArray(questionSlots) ? questionSlots : []).filter(
    (entry) => !idSet.has(String(entry?.questionId || "")),
  );

  nextOrder.forEach((qId, optIdx) => {
    kept.push({
      slotIndex,
      optionIndex: optIdx,
      slotRole: optIdx === 0 ? "primary" : "or",
      questionId: qId,
    });
  });

  return kept;
}

/**
 * Convenience helper swapping two questions in a 2-option slot.
 */
export function swapOrPairInSlots(
  questionSlots = [],
  slotIndex,
  primaryQuestionId,
  orQuestionId,
) {
  return reorderOptionsInSlot(
    questionSlots,
    slotIndex,
    [primaryQuestionId, orQuestionId],
    0,
    1,
  );
}

function getLabel(cat, isEnglish) {
  return getCategoryDisplayName(cat, isEnglish) || CATEGORY_LABELS[cat] || cat;
}

/**
 * Builds ordered preview groups from selected questions using a 3-tier priority:
 *  1. Subject.categorySequence (exact order + 2/3/4+ option OR groups)
 *  2. Subject.categories (legacy flat array order)
 *  3. Fallback CATEGORY_ORDER (default Combined order for target classes)
 *
 * Guarantees zero dropped questions: unmatched categories are appended safely.
 */
export function buildOrderedQuestionGroups({
  questions = [],
  questionSlots = [],
  subject = null,
  isCombinedMode = false,
  isTargetClass = false,
  isEnglish = false,
}) {
  if (!Array.isArray(questions) || questions.length === 0) return [];

  const slotMapByQuestionId = new Map();
  (Array.isArray(questionSlots) ? questionSlots : []).forEach((s) => {
    if (s?.questionId && Number.isInteger(Number(s.slotIndex))) {
      const optIdx =
        s.optionIndex !== undefined &&
        s.optionIndex !== null &&
        Number.isInteger(Number(s.optionIndex)) &&
        Number(s.optionIndex) >= 0
          ? Number(s.optionIndex)
          : s.slotRole === "or"
            ? 1
            : 0;
      slotMapByQuestionId.set(String(s.questionId), {
        slotIndex: Number(s.slotIndex),
        optionIndex: optIdx,
        slotRole: optIdx === 0 ? "primary" : "or",
      });
    }
  });

  const sequence = resolveSubjectSequence(subject);
  const consumedIds = new Set();
  const orderedGroups = [];

  if (sequence.length > 0) {
    sequence.forEach((slot, slotIndex) => {
      const allCats = getSlotAllCategories(slot);
      if (allCats.length === 0) return;

      // Single-category slot (no OR options)
      if (allCats.length === 1) {
        const primary = allCats[0];
        const explicitQs = [];
        const fallbackQs = [];
        questions.forEach((q) => {
          const qId = String(q?._id || "");
          if (!qId || consumedIds.has(qId)) return;
          const mapped = slotMapByQuestionId.get(qId);
          if (mapped && mapped.slotIndex === slotIndex) {
            explicitQs.push(q);
          } else if (!mapped && (q.category || "General") === primary) {
            fallbackQs.push(q);
          }
        });
        const matched = [...explicitQs, ...fallbackQs];
        if (matched.length === 0) return;

        matched.forEach((q) => consumedIds.add(String(q._id)));
        let serial = 1;
        orderedGroups.push({
          type: "group",
          key: `slot-${slotIndex}-${primary}`,
          slotIndex,
          category: primary,
          label: getLabel(primary, isEnglish),
          questions: matched.map((q) => ({ ...q, serialNumber: serial++ })),
        });
        return;
      }

      // Multi-option OR slot (2, 3, 4+ options)
      const optionBuckets = allCats.map(() => []);
      const unassigned = [];

      questions.forEach((q) => {
        const qId = String(q?._id || "");
        if (!qId || consumedIds.has(qId)) return;
        const mapped = slotMapByQuestionId.get(qId);
        if (mapped && mapped.slotIndex === slotIndex) {
          const clampedIdx = Math.min(
            Math.max(0, mapped.optionIndex),
            optionBuckets.length - 1,
          );
          optionBuckets[clampedIdx].push(q);
        } else if (!mapped && allCats.includes(q.category || "General")) {
          unassigned.push(q);
        }
      });

      // Place unassigned questions into the first matching empty option bucket (or matching first bucket)
      for (const q of unassigned) {
        const cat = q.category || "General";
        let targetIdx = allCats.findIndex(
          (c, idx) => c === cat && optionBuckets[idx].length === 0,
        );
        if (targetIdx === -1) {
          targetIdx = allCats.findIndex((c) => c === cat);
        }
        if (targetIdx !== -1) {
          optionBuckets[targetIdx].push(q);
        }
      }

      const totalMatched = optionBuckets.reduce((sum, b) => sum + b.length, 0);
      if (totalMatched === 0) return;

      const populatedBuckets = optionBuckets
        .map((qs, idx) => ({ idx, cat: allCats[idx], qs }))
        .filter((b) => b.qs.length > 0);

      optionBuckets.forEach((b) =>
        b.forEach((q) => consumedIds.add(String(q._id))),
      );

      // If only 1 option bucket is populated (and no OR partner), render cleanly without "অথবা,"
      if (populatedBuckets.length === 1) {
        const onlyBucket = populatedBuckets[0];
        let serial = 1;
        orderedGroups.push({
          type: "group",
          key: `slot-${slotIndex}-${onlyBucket.cat}`,
          slotIndex,
          category: onlyBucket.cat,
          label: getLabel(onlyBucket.cat, isEnglish),
          questions: onlyBucket.qs.map((q) => ({
            ...q,
            serialNumber: serial++,
          })),
        });
        return;
      }

      // 2+ option buckets populated -> OR group: (ক), অথবা (খ), অথবা (গ), অথবা (ঘ)...
      const items = [];
      const extraQuestions = [];
      populatedBuckets.forEach((bucket, displayIdx) => {
        const [firstQ, ...restQs] = bucket.qs;
        items.push({
          optionIndex: displayIdx,
          rawOptionIndex: bucket.idx,
          optionLabel: getOptionLetter(displayIdx),
          category: bucket.cat,
          showOrDivider: displayIdx > 0,
          question: { ...firstQ, serialNumber: displayIdx + 1 },
        });
        restQs.forEach((eq) => {
          extraQuestions.push({ ...eq, optionIndex: displayIdx });
        });
      });

      const uniqueLabels = [];
      const seenLabels = new Set();
      populatedBuckets.forEach((b) => {
        const lbl = getLabel(b.cat, isEnglish);
        if (!seenLabels.has(lbl)) {
          seenLabels.add(lbl);
          uniqueLabels.push(lbl);
        }
      });

      orderedGroups.push({
        type: "orGroup",
        key: `or-slot-${slotIndex}-${allCats.join("-")}`,
        slotIndex,
        category: items[0].category,
        primaryCategory: items[0].category,
        label: uniqueLabels.join(" অথবা "),
        items,
        extraQuestions,
        primaryQuestion: items[0].question,
        orQuestion: items[1]?.question || null,
        questions: [
          ...items.map((it) => it.question),
          ...extraQuestions,
        ],
      });
    });
  }

  // Fallback for remaining/unmatched questions (zero dropped questions)
  const remainingByCategory = {};
  questions.forEach((q) => {
    const qId = String(q?._id || "");
    if (!qId || consumedIds.has(qId)) return;
    const cat = q.category || "General";
    if (!remainingByCategory[cat]) remainingByCategory[cat] = [];
    remainingByCategory[cat].push(q);
  });

  let finalOrder = CATEGORY_ORDER;
  if (isCombinedMode && isTargetClass) {
    finalOrder = [
      "MCQ",
      "ShortAnswer",
      "Creative",
      ...CATEGORY_ORDER.filter(
        (cat) => cat !== "MCQ" && cat !== "ShortAnswer" && cat !== "Creative",
      ),
    ];
  }

  finalOrder.forEach((cat) => {
    if (remainingByCategory[cat] && remainingByCategory[cat].length > 0) {
      let serial = 1;
      orderedGroups.push({
        type: "group",
        key: `fallback-${cat}`,
        category: cat,
        label:
          getCategoryDisplayName(cat, isEnglish) ||
          CATEGORY_LABELS[cat] ||
          "সাধারণ প্রশ্ন",
        questions: remainingByCategory[cat].map((q) => ({
          ...q,
          serialNumber: serial++,
        })),
      });
      delete remainingByCategory[cat];
    }
  });

  Object.keys(remainingByCategory).forEach((cat) => {
    let serial = 1;
    orderedGroups.push({
      type: "group",
      key: `fallback-${cat}`,
      category: cat,
      label:
        getCategoryDisplayName(cat, isEnglish) || CATEGORY_LABELS[cat] || cat,
      questions: remainingByCategory[cat].map((q) => ({
        ...q,
        serialNumber: serial++,
      })),
    });
  });

  return orderedGroups;
}
