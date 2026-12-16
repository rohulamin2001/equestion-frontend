export function extractSubPackageIds(sub) {
  const ids = new Set();
  if (Array.isArray(sub?.packageIds)) {
    for (const id of sub.packageIds) {
      if (id) ids.add(String(id).trim());
    }
  }
  if (sub?.packageId) {
    for (const part of String(sub.packageId).split(",")) {
      const clean = part.trim();
      if (clean) ids.add(clean);
    }
  }
  return Array.from(ids);
}

export function addNormalizedClass(clsSet, rawClass) {
  if (!rawClass) return;
  const trimmed = String(rawClass).trim();
  clsSet.add(trimmed);
  if (
    trimmed === "Class 9" ||
    trimmed === "Class 10" ||
    trimmed === "Class 9-10" ||
    trimmed === "নবম-দশম শ্রেণী" ||
    trimmed === "নবম/দশম শ্রেণী"
  ) {
    clsSet.add("Class 9-10");
    clsSet.add("Class 9");
    clsSet.add("Class 10");
  }
  if (
    trimmed === "HSC" ||
    trimmed === "Class 11" ||
    trimmed === "Class 12" ||
    trimmed === "Class 11-12" ||
    trimmed === "এইচএসসি"
  ) {
    clsSet.add("HSC");
    clsSet.add("Class 11");
    clsSet.add("Class 12");
    clsSet.add("Class 11-12");
  }
}

const KNOWN_PACKAGE_CLASSES = [
  {
    match: (id) =>
      id.includes("all-classes") ||
      id.includes("all-in-one") ||
      id.includes("swadhin"),
    classes: [
      "Class 3",
      "Class 4",
      "Class 5",
      "Class 6",
      "Class 7",
      "Class 8",
      "Class 9-10",
      "Class 9",
      "Class 10",
      "HSC",
    ],
  },
  {
    match: (id) => id.includes("diganta"),
    classes: ["Class 6", "Class 7", "Class 8", "Class 9-10", "HSC"],
  },
  {
    match: (id) => id.includes("pragati"),
    classes: [
      "Class 3",
      "Class 4",
      "Class 5",
      "Class 6",
      "Class 7",
      "Class 8",
      "Class 9-10",
    ],
  },
  {
    match: (id) =>
      id.includes("6-to-10") || id.includes("6-10") || id.includes("anneshon"),
    classes: ["Class 6", "Class 7", "Class 8", "Class 9-10", "Class 9", "Class 10"],
  },
  {
    match: (id) => id.includes("uttaran"),
    classes: ["Class 6", "Class 7", "Class 8"],
  },
  {
    match: (id) =>
      id.includes("3-to-5") || id.includes("3-5") || id.includes("ankur"),
    classes: ["Class 3", "Class 4", "Class 5"],
  },
  {
    match: (id) =>
      id.includes("9-10") ||
      id.includes("9-to-10") ||
      id.includes("class-9") ||
      id.includes("class-10") ||
      id.includes("shikhoor"),
    classes: ["Class 9-10", "Class 9", "Class 10"],
  },
  {
    match: (id) =>
      id.includes("hsc") ||
      id.includes("11-12") ||
      id.includes("college") ||
      id.includes("utkarsha") ||
      id.includes("unmesh"),
    classes: ["HSC", "Class 11", "Class 12"],
  },
  { match: (id) => id.includes("class-3-"), classes: ["Class 3"] },
  { match: (id) => id.includes("class-4-"), classes: ["Class 4"] },
  { match: (id) => id.includes("class-5-"), classes: ["Class 5"] },
  { match: (id) => id.includes("class-6-"), classes: ["Class 6"] },
  { match: (id) => id.includes("class-7-"), classes: ["Class 7"] },
  { match: (id) => id.includes("class-8-"), classes: ["Class 8"] },
  {
    match: (id) => id.startsWith("teacher-"),
    classes: ["Class 6", "Class 7", "Class 8", "Class 9-10", "Class 9", "Class 10"],
  },
];

const SUBJECT_PACK_PATTERNS = [
  { match: (id) => id.includes("subject-pack-math"), pattern: /গণিত|উচ্চতর গণিত|Math|Higher Math/i, classes: ["Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9-10", "HSC"] },
  { match: (id) => id.includes("subject-pack-physics-science"), pattern: /পদার্থ|বিজ্ঞান|Physics|Science/i, classes: ["Class 6", "Class 7", "Class 8", "Class 9-10", "HSC"] },
  { match: (id) => id.includes("subject-pack-chemistry"), pattern: /রসায়ন|রসায়ন|Chemistry/i, classes: ["Class 9-10", "HSC"] },
  { match: (id) => id.includes("subject-pack-english"), pattern: /ইংরেজি|English/i, classes: ["Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9-10", "HSC"] },
  { match: (id) => id.includes("subject-pack-bangla"), pattern: /বাংলা|Bangla/i, classes: ["Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9-10", "HSC"] },
  { match: (id) => id.includes("subject-pack-accounting"), pattern: /হিসাববিজ্ঞান|ফিন্যান্স|Accounting|Finance/i, classes: ["Class 9-10", "HSC"] },
];

export function collectClassesFromSubscription(sub, clsSet, packagesById = new Map()) {
  const pkgIds = extractSubPackageIds(sub);
  for (const rawId of pkgIds) {
    const pkgDoc = packagesById.get(rawId);
    if (pkgDoc?.classes?.length) {
      pkgDoc.classes.forEach((c) => addNormalizedClass(clsSet, c));
      continue;
    }
    const lowerId = rawId.toLowerCase();
    for (const rule of KNOWN_PACKAGE_CLASSES) {
      if (rule.match(lowerId)) {
        rule.classes.forEach((c) => addNormalizedClass(clsSet, c));
      }
    }
    for (const sp of SUBJECT_PACK_PATTERNS) {
      if (sp.match(lowerId)) {
        sp.classes.forEach((c) => addNormalizedClass(clsSet, c));
      }
    }
  }

  if (sub.purchaseType === "Package" || sub.purchaseType === "Class") {
    sub.classNames?.forEach((c) => addNormalizedClass(clsSet, c));
  } else if (sub.purchaseType === "Subject") {
    sub.subjectIds?.forEach((s) => {
      const clsName = s?.className;
      if (clsName) addNormalizedClass(clsSet, clsName);
    });
  }
}

export function matchesSubscriptionVersion(sub, targetVersion) {
  if (!sub?.version) return true;
  if (sub.version === targetVersion) return true;
  return sub.version === "Madrasah"
    ? targetVersion === "Madrasah"
    : targetVersion !== "Madrasah";
}

export function doesSubscriptionUnlockSubject(
  sub,
  { subjectId, subjectName, subjectClassName, subjectVersion = "Bangla" },
  packagesById = new Map(),
) {
  const now = new Date();
  if (!sub?.isActive || sub.isSuspended || new Date(sub.endDate) < now) {
    return false;
  }

  const versionMatches = matchesSubscriptionVersion(sub, subjectVersion);
  const pkgIds = extractSubPackageIds(sub);

  if (versionMatches && pkgIds.length > 0) {
    for (const rawId of pkgIds) {
      const pkgDoc = packagesById.get(rawId);
      if (pkgDoc) {
        const clsSet = new Set();
        (pkgDoc.classes || []).forEach((c) => addNormalizedClass(clsSet, c));
        const classMatch = clsSet.size === 0 || clsSet.has(subjectClassName);
        if (classMatch) {
          if (pkgDoc.subjectPattern) {
            if (new RegExp(pkgDoc.subjectPattern, "i").test(subjectName || "")) {
              return true;
            }
          } else if (pkgDoc.category !== "subject-pack") {
            return true;
          }
        }
      }

      const lowerId = rawId.toLowerCase();
      for (const sp of SUBJECT_PACK_PATTERNS) {
        if (sp.match(lowerId)) {
          const clsSet = new Set();
          sp.classes.forEach((c) => addNormalizedClass(clsSet, c));
          if (clsSet.has(subjectClassName) && sp.pattern.test(subjectName || "")) {
            return true;
          }
        }
      }

      for (const rule of KNOWN_PACKAGE_CLASSES) {
        if (rule.match(lowerId) && !lowerId.startsWith("teacher-")) {
          const clsSet = new Set();
          rule.classes.forEach((c) => addNormalizedClass(clsSet, c));
          if (clsSet.has(subjectClassName)) {
            return true;
          }
        }
      }
    }
  }

  if (sub.packageId && sub.packageId.startsWith("teacher-")) {
    if ((sub.version || "Bangla") !== subjectVersion) return false;
    const pkgKey = sub.packageId.replace("-madrasah", "").replace("-english", "");
    const clsSet = new Set(["Class 6", "Class 7", "Class 8", "Class 9-10", "Class 9", "Class 10"]);
    if (clsSet.has(subjectClassName)) {
      if (pkgKey === "teacher-bangla-6-10" && /বাংলা|Bangla/i.test(subjectName)) return true;
      if (pkgKey === "teacher-math-6-10" && /গণিত|Math/i.test(subjectName)) return true;
      if (pkgKey === "teacher-science-6-10" && /বিজ্ঞান|Science/i.test(subjectName)) return true;
      if (pkgKey === "teacher-english-6-10" && /English|ইংরেজি/i.test(subjectName)) return true;
      if (pkgKey === "teacher-ict-6-10" && /আইসিটি|ICT/i.test(subjectName)) return true;
      if (pkgKey === "teacher-bgs-6-10" && /বাংলাদেশ ও বিশ্বপরিচয়|BGS|Bangladesh/i.test(subjectName)) return true;
      if (pkgKey === "teacher-islam-6-10" && /ইসলাম শিক্ষা|Islam/i.test(subjectName)) return true;
      if (pkgKey === "teacher-agriculture-6-10" && /কৃষি শিক্ষা|Agri/i.test(subjectName)) return true;
    }
  }

  if (sub.purchaseType === "Package" || sub.purchaseType === "Class") {
    const clsSet = new Set();
    sub.classNames?.forEach((c) => addNormalizedClass(clsSet, c));
    if (clsSet.has(subjectClassName) && versionMatches) return true;
  }

  if (sub.purchaseType === "Subject") {
    return Boolean(
      sub.subjectIds?.some((s) => (s?._id || s || "").toString() === String(subjectId)),
    );
  }

  return false;
}
