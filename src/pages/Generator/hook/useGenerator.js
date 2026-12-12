import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { GENERATOR_CLASSES as classes } from "../../../constants/classes";
import { useUserContext } from "../../../context/UserContext";
import apiClient from "../../../lib/apiClient";

export const useGenerator = (mode = "manual") => {
  const navigate = useNavigate();
  const { role: userRole } = useUserContext();
  const isAdminOrSuperAdmin = userRole === "Super Admin" || userRole === "Admin";

  // Form states
  const [examName, setExamName] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [tempSelectedSubjects, setTempSelectedSubjects] = useState([]);
  const [selectedChapters, setSelectedChapters] = useState([]);
  const [questionType, setQuestionType] = useState("MCQ");
  const [totalMarks, setTotalMarks] = useState("100");
  const [selectedAutoCategories, setSelectedAutoCategories] = useState([]);
  const [categoryMarks, setCategoryMarks] = useState({});

  // Modal and filter states
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState("all"); // 'all', 'bangla', 'english', 'madrasah'

  // Fetch active subscriptions using React Query
  const mySubscriptionsQuery = useQuery({
    queryKey: ["mySubscriptions"],
    queryFn: async () => {
      const res = await apiClient.get("/subscriptions/my-subscriptions");
      return res.data.subscriptions || [];
    },
  });

  const userSubs = mySubscriptionsQuery.data || [];
  const loadingSubs = mySubscriptionsQuery.isLoading;

  // Helper to add class with full normalization (e.g. Class 9 / Class 10 <-> Class 9-10)
  const addNormalizedClass = (clsSet, clsName) => {
    if (!clsName) return;
    const trimmed = String(clsName).trim();
    clsSet.add(trimmed);

    if (
      trimmed === "Class 9" ||
      trimmed === "Class 10" ||
      trimmed === "Class 9-10" ||
      trimmed === "৯ম" ||
      trimmed === "১০ম" ||
      trimmed === "নবম" ||
      trimmed === "দশম" ||
      trimmed === "Class 9 - 10" ||
      trimmed.includes("Class 9") ||
      trimmed.includes("Class 10")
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
  };

  // Filter classes based on active subscriptions
  const activeClasses = (() => {
    if (isAdminOrSuperAdmin) {
      return classes.map((c) => c.value);
    }

    const now = new Date();
    const clsSet = new Set();
    userSubs.forEach((sub) => {
      if (!sub.isActive || sub.isSuspended || new Date(sub.endDate) < now) {
        return;
      }

      // 1. Expand known package IDs
      if (sub.packageId) {
        const pkgId = String(sub.packageId).toLowerCase();
        if (pkgId.includes("all-classes") || pkgId.includes("all-in-one")) {
          [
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
          ].forEach((c) => addNormalizedClass(clsSet, c));
        } else if (pkgId.includes("6-to-10") || pkgId.includes("6-10")) {
          [
            "Class 6",
            "Class 7",
            "Class 8",
            "Class 9-10",
            "Class 9",
            "Class 10",
          ].forEach((c) => addNormalizedClass(clsSet, c));
        } else if (pkgId.includes("3-to-5") || pkgId.includes("3-5")) {
          ["Class 3", "Class 4", "Class 5"].forEach((c) =>
            addNormalizedClass(clsSet, c),
          );
        } else if (
          pkgId.includes("9-10") ||
          pkgId.includes("9-to-10") ||
          pkgId.includes("class-9") ||
          pkgId.includes("class-10")
        ) {
          ["Class 9-10", "Class 9", "Class 10"].forEach((c) =>
            addNormalizedClass(clsSet, c),
          );
        } else if (
          pkgId.includes("hsc") ||
          pkgId.includes("11-12") ||
          pkgId.includes("college")
        ) {
          ["HSC", "Class 11", "Class 12"].forEach((c) =>
            addNormalizedClass(clsSet, c),
          );
        }
      }

      // 2. Teacher packages
      if (sub.packageId && sub.packageId.startsWith("teacher-")) {
        [
          "Class 6",
          "Class 7",
          "Class 8",
          "Class 9-10",
          "Class 9",
          "Class 10",
        ].forEach((c) => addNormalizedClass(clsSet, c));
      } else if (
        sub.purchaseType === "Package" ||
        sub.purchaseType === "Class"
      ) {
        sub.classNames?.forEach((c) => addNormalizedClass(clsSet, c));
      } else if (sub.purchaseType === "Subject") {
        sub.subjectIds?.forEach((s) => {
          const clsName = s?.className;
          if (clsName) addNormalizedClass(clsSet, clsName);
        });
      }
    });

    return Array.from(clsSet);
  })();

  const filteredClasses = classes.filter((c) =>
    activeClasses.includes(c.value),
  );

  // Set default selected class during render based on active subscriptions
  if (!loadingSubs) {
    if (filteredClasses.length > 0) {
      const isCurrentClassActive = filteredClasses.some(
        (c) => c.value === selectedClass,
      );
      if (selectedClass && !isCurrentClassActive) {
        setSelectedClass("");
      }
    } else if (selectedClass !== "") {
      setSelectedClass("");
    }
  }

  // Fetch syllabus details for selected class using React Query
  const syllabusQuery = useQuery({
    queryKey: ["syllabus", selectedClass],
    queryFn: async () => {
      const res = await apiClient.get(`/syllabus?className=${selectedClass}`);
      const fetchedSyllabus = res.data.syllabus || [];
      // Sort: Bangla version first, English version second, Madrasah version third
      return [...fetchedSyllabus].sort((a, b) => {
        if (a.version === "Bangla" && b.version !== "Bangla") return -1;
        if (b.version === "Bangla" && a.version !== "Bangla") return 1;
        if (a.version === "English" && b.version === "Madrasah") return -1;
        if (a.version === "Madrasah" && b.version === "English") return 1;
        return 0;
      });
    },
    enabled: !!selectedClass,
  });

  const syllabusList = syllabusQuery.data || [];
  const fetchingSyllabus = syllabusQuery.isFetching || syllabusQuery.isLoading;

  // Handle class change: update class and synchronously reset subjects & chapters
  const handleClassChange = (newClassOrUpdater) => {
    const nextClass =
      typeof newClassOrUpdater === "function"
        ? newClassOrUpdater(selectedClass)
        : newClassOrUpdater;

    setSelectedClass(nextClass);
    setSelectedSubjects([]);
    setSelectedChapters([]);
    setTotalMarks("100");
    setSelectedAutoCategories([]);
    setCategoryMarks({});
  };

  // Handle subjects change: update subjects and synchronously update default total marks
  const handleSubjectsChange = (newSubjectsOrUpdater) => {
    const nextSubjects =
      typeof newSubjectsOrUpdater === "function"
        ? newSubjectsOrUpdater(selectedSubjects)
        : newSubjectsOrUpdater;

    setSelectedSubjects(nextSubjects);

    if (nextSubjects && nextSubjects.length > 0) {
      const defaultMarks = String(nextSubjects[0].subjectId?.totalMarks || "100");
      setTotalMarks(defaultMarks);

      const catSet = new Set();
      nextSubjects.forEach((sub) => {
        (sub.subjectId?.categories || sub.categories || []).forEach((c) =>
          catSet.add(c),
        );
      });
      const validCats = Array.from(catSet);
      setSelectedAutoCategories((prev) => {
        const kept = prev.filter((c) => validCats.includes(c));
        if (kept.length > 0) return kept;
        return validCats.length > 0 ? [validCats[0]] : [];
      });
      if (validCats.length > 0) {
        setCategoryMarks((prev) => {
          const next = { ...prev };
          if (!next[validCats[0]]) {
            next[validCats[0]] =
              validCats[0] === "Creative"
                ? "50"
                : validCats[0] === "MCQ"
                  ? "25"
                  : defaultMarks;
          }
          return next;
        });
      }
    } else {
      setTotalMarks("100");
      setSelectedAutoCategories([]);
      setCategoryMarks({});
    }
  };

  const handleOpenSubjectModal = () => {
    if (!selectedClass) {
      toast.error("দয়া করে প্রথমে শ্রেণি সিলেক্ট করুন!");
      return;
    }
    setTempSelectedSubjects(selectedSubjects);
    setShowSubjectModal(true);
  };

  // Verify access helper for a subject
  const hasSubjectAccess = (subject) => {
    if (!subject) return false;
    if (isAdminOrSuperAdmin) return true;

    const subId = (subject.subjectId?._id || subject.subjectId || "").toString();
    const subjectName =
      subject.subjectName || subject.subjectId?.subjectName || "";
    const subjectVersion = subject.version || "Bangla";
    const subjectClassName =
      subject.className || subject.subjectId?.className || selectedClass;
    const now = new Date();

    return userSubs.some((sub) => {
      if (!sub.isActive || sub.isSuspended || new Date(sub.endDate) < now)
        return false;

      const subVersion = sub.version || "Bangla";

      // 1. Teacher package check
      if (sub.packageId && sub.packageId.startsWith("teacher-")) {
        if (subVersion !== subjectVersion) return false;
        const pkgKey = sub.packageId.replace("-madrasah", "");
        const classesList = [
          "Class 6",
          "Class 7",
          "Class 8",
          "Class 9-10",
          "Class 9",
          "Class 10",
        ];
        if (
          classesList.includes(selectedClass) ||
          classesList.includes(subjectClassName)
        ) {
          if (
            pkgKey === "teacher-bangla-6-10" &&
            /বাংলা|Bangla/i.test(subjectName)
          )
            return true;
          if (pkgKey === "teacher-math-6-10" && /গণিত|Math/i.test(subjectName))
            return true;
          if (
            pkgKey === "teacher-science-6-10" &&
            /বিজ্ঞান|Science/i.test(subjectName)
          )
            return true;
          if (
            pkgKey === "teacher-english-6-10" &&
            /English|ইংরেজি/i.test(subjectName)
          )
            return true;
          if (pkgKey === "teacher-ict-6-10" && /আইসিটি|ICT/i.test(subjectName))
            return true;
          if (
            pkgKey === "teacher-bgs-6-10" &&
            /বাংলাদেশ ও বিশ্বপরিচয়|BGS|Bangladesh/i.test(subjectName)
          )
            return true;
          if (
            pkgKey === "teacher-islam-6-10" &&
            /ইসলাম শিক্ষা|Islam/i.test(subjectName)
          )
            return true;
          if (
            pkgKey === "teacher-agriculture-6-10" &&
            /কৃষি শিক্ষা|Agri/i.test(subjectName)
          )
            return true;
        }
      }

      // 2. Package ID check (all-classes, 6-to-10, 9-10, etc.)
      if (sub.packageId) {
        const pkgId = String(sub.packageId).toLowerCase();
        const matchesVersion =
          !sub.version ||
          sub.version === subjectVersion ||
          (sub.version === "Madrasah"
            ? subjectVersion === "Madrasah"
            : subjectVersion !== "Madrasah");

        if (matchesVersion) {
          if (pkgId.includes("all-classes") || pkgId.includes("all-in-one"))
            return true;
          if (
            (pkgId.includes("6-to-10") || pkgId.includes("6-10")) &&
            [
              "Class 6",
              "Class 7",
              "Class 8",
              "Class 9-10",
              "Class 9",
              "Class 10",
            ].some((c) => c === selectedClass || c === subjectClassName)
          )
            return true;
          if (
            (pkgId.includes("3-to-5") || pkgId.includes("3-5")) &&
            ["Class 3", "Class 4", "Class 5"].some(
              (c) => c === selectedClass || c === subjectClassName,
            )
          )
            return true;
          if (
            (pkgId.includes("9-10") ||
              pkgId.includes("9-to-10") ||
              pkgId.includes("class-9") ||
              pkgId.includes("class-10")) &&
            ["Class 9-10", "Class 9", "Class 10"].some(
              (c) => c === selectedClass || c === subjectClassName,
            )
          )
            return true;
          if (
            (pkgId.includes("hsc") ||
              pkgId.includes("11-12") ||
              pkgId.includes("college")) &&
            ["HSC", "Class 11", "Class 12"].some(
              (c) => c === selectedClass || c === subjectClassName,
            )
          )
            return true;
        }
      }

      // 3. PurchaseType Package or Class
      if (sub.purchaseType === "Package" || sub.purchaseType === "Class") {
        const subClasses = new Set();
        sub.classNames?.forEach((c) => addNormalizedClass(subClasses, c));

        const classMatches =
          subClasses.has(selectedClass) || subClasses.has(subjectClassName);
        const versionMatches =
          !sub.version ||
          sub.version === subjectVersion ||
          (sub.version === "Madrasah"
            ? subjectVersion === "Madrasah"
            : subjectVersion !== "Madrasah");

        return classMatches && versionMatches;
      }

      // 4. Subject purchase
      if (sub.purchaseType === "Subject") {
        return sub.subjectIds?.some(
          (s) => (s?._id || s || "").toString() === subId,
        );
      }

      return false;
    });
  };

  const hasLockedSubject = selectedSubjects.some(
    (sub) => !hasSubjectAccess(sub),
  );

  // Filter subjects based on version select tab and active subscription access
  const filteredSyllabusList = syllabusList.filter((item) => {
    if (!hasSubjectAccess(item)) return false;
    if (subjectFilter === "bangla") return item.version === "Bangla";
    if (subjectFilter === "english") return item.version === "English";
    if (subjectFilter === "madrasah") return item.version === "Madrasah";
    return true;
  });

  // Generate mutation using React Query Mutation
  const generateMutation = useMutation({
    mutationFn: async ({
      examName,
      selectedClass,
      selectedSubjects,
      selectedChapters,
      questionType,
      totalMarks,
    }) => {
      const promises = selectedSubjects.map(async (subject) => {
        const subId = subject.subjectId?._id || subject.subjectId;
        const subjectChapters = selectedChapters
          .filter((key) => key.startsWith(subId))
          .map((key) => parseInt(key.split("_")[1], 10));

        if (subjectChapters.length === 0) {
          throw new Error(
            `দয়া করে ${subject.subjectName} বিষয়ের জন্য অন্তত একটি অধ্যায় সিলেক্ট করুন।`,
          );
        }

        return apiClient.post("/question-sets", {
          examName,
          className: selectedClass,
          subjectId: subId,
          chapters: subjectChapters,
          category: questionType,
          totalMarks: parseInt(totalMarks, 10) || 100,
        });
      });

      return Promise.all(promises);
    },
    onSuccess: (results) => {
      toast.success("প্রশ্ন সেট সফলভাবে তৈরি করা হয়েছে!");
      const navOptions = { state: { justCreated: true } };
      if (results.length > 0) {
        const ids = results
          .map((r) => r.data?.questionSet?._id)
          .filter(Boolean)
          .join(",");
        navigate(`/dashboard/questions?setId=${ids}`, navOptions);
      } else {
        navigate("/dashboard/questions", navOptions);
      }
    },
    onError: (err) => {
      console.error("Error generating question set:", err);
      toast.error(
        err.message ||
          err.response?.data?.error ||
          "প্রশ্ন সেট তৈরি করতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Auto-generate mutation: picks questions automatically & redirects straight to Print/Preview
  const autoGenerateMutation = useMutation({
    mutationFn: async ({
      examName,
      selectedClass,
      selectedSubjects,
      selectedChapters,
      allocations,
      autoTotalMarks,
    }) => {
      const promises = selectedSubjects.map(async (subject) => {
        const subId = subject.subjectId?._id || subject.subjectId;
        const subjectChapters = selectedChapters
          .filter((key) => key.startsWith(subId))
          .map((key) => parseInt(key.split("_")[1], 10));

        if (subjectChapters.length === 0) {
          throw new Error(
            `দয়া করে ${subject.subjectName} বিষয়ের জন্য অন্তত একটি অধ্যায় সিলেক্ট করুন।`,
          );
        }

        return apiClient.post("/question-sets/auto-generate", {
          examName,
          className: selectedClass,
          subjectId: subId,
          chapters: subjectChapters,
          allocations,
          totalMarks: autoTotalMarks,
        });
      });

      return Promise.all(promises);
    },
    onSuccess: (results) => {
      const ids = results
        .map((r) => r.data?.questionSet?._id)
        .filter(Boolean)
        .join(",");
      const shortfallResult = results.find(
        (r) => r.data?.generationSummary?.hasShortfall,
      );

      if (shortfallResult) {
        toast.warning(shortfallResult.data.message);
      } else {
        toast.success("১ ক্লিকে প্রশ্ন সেট সফলভাবে তৈরি করা হয়েছে!");
      }

      if (ids) {
        navigate(`/dashboard/questions/preview?setId=${ids}`, {
          state: {
            generationSummary: results[0]?.data?.generationSummary || null,
          },
        });
      } else {
        navigate("/dashboard/created-questions");
      }
    },
    onError: (err) => {
      console.error("Error auto-generating question set:", err);
      toast.error(
        err.message ||
          err.response?.data?.error ||
          "স্বয়ংক্রিয়ভাবে প্রশ্ন সেট তৈরি করতে ব্যর্থ হয়েছে",
      );
    },
  });

  const activeCategories = (() => {
    if (!selectedSubjects || selectedSubjects.length === 0) return [];
    const catSet = new Set();
    selectedSubjects.forEach((sub) => {
      const cats = sub.subjectId?.categories || sub.categories || [];
      cats.forEach((cat) => catSet.add(cat));
    });
    return Array.from(catSet);
  })();

  const toggleAutoCategory = (catValue) => {
    setSelectedAutoCategories((prev) => {
      if (prev.includes(catValue)) {
        return prev.filter((c) => c !== catValue);
      }
      return [...prev, catValue];
    });
    setCategoryMarks((prev) => {
      if (prev[catValue] && Number(prev[catValue]) > 0) return prev;
      const defaultVal =
        catValue === "Creative" ? "50" : catValue === "MCQ" ? "25" : "20";
      return { ...prev, [catValue]: defaultVal };
    });
  };

  const setAutoCategoryMarks = (catValue, value) => {
    setCategoryMarks((prev) => ({
      ...prev,
      [catValue]: value,
    }));
  };

  const applyAutoSplitPreset = (allocMap) => {
    const validKeys = Object.keys(allocMap).filter((k) =>
      activeCategories.includes(k),
    );
    if (validKeys.length === 0) return;
    setSelectedAutoCategories(validKeys);
    setCategoryMarks((prev) => {
      const next = { ...prev };
      validKeys.forEach((k) => {
        next[k] = String(allocMap[k]);
      });
      return next;
    });
  };

  const autoTotalMarks = selectedAutoCategories.reduce(
    (sum, cat) => sum + (parseInt(categoryMarks[cat], 10) || 0),
    0,
  );

  // Reset questionType if it's invalid for current subjects
  const isQuestionTypeValid =
    activeCategories.includes(questionType) || questionType === "Combined";
  if (activeCategories.length > 0 && !isQuestionTypeValid) {
    setQuestionType(activeCategories[0]);
  }

  return {
    // States & Setters
    examName,
    setExamName,
    selectedClass,
    setSelectedClass: handleClassChange,
    selectedSubjects,
    setSelectedSubjects: handleSubjectsChange,
    tempSelectedSubjects,
    setTempSelectedSubjects,
    selectedChapters,
    setSelectedChapters,
    questionType,
    setQuestionType,
    activeCategories,
    totalMarks,
    setTotalMarks,
    selectedAutoCategories,
    categoryMarks,
    autoTotalMarks,
    toggleAutoCategory,
    setAutoCategoryMarks,
    applyAutoSplitPreset,
    showSubjectModal,
    setShowSubjectModal,
    showChapterModal,
    setShowChapterModal,
    subjectFilter,
    setSubjectFilter,

    // Lists
    classes: filteredClasses,
    syllabusList,
    filteredSyllabusList,

    // Loading/Fetching states
    loadingSubs,
    fetchingSyllabus,
    generating:
      mode === "auto"
        ? autoGenerateMutation.isPending
        : generateMutation.isPending,

    // Helper status
    hasLockedSubject,
    hasSubjectAccess,

    // Actions
    handleOpenSubjectModal,
    handleGenerate: (e) => {
      e.preventDefault();
      if (!examName.trim()) {
        toast.error("দয়া করে পরীক্ষার নাম লিখুন!");
        return;
      }
      if (selectedSubjects.length === 0) {
        toast.error("দয়া করে অন্তত একটি বিষয় সিলেক্ট করুন!");
        return;
      }
      if (selectedChapters.length === 0) {
        toast.error("দয়া করে অন্তত একটি অধ্যায় সিলেক্ট করুন!");
        return;
      }

      if (mode === "auto") {
        if (selectedAutoCategories.length === 0) {
          toast.error("দয়া করে অন্তত একটি প্রশ্নের ক্যাটাগরি নির্বাচন করুন!");
          return;
        }
        const allocations = selectedAutoCategories
          .map((cat) => ({
            category: cat,
            marks: parseInt(categoryMarks[cat], 10) || 0,
          }))
          .filter((a) => a.marks > 0);

        if (
          allocations.length !== selectedAutoCategories.length ||
          autoTotalMarks <= 0
        ) {
          toast.error("প্রতিটি নির্বাচিত ক্যাটাগরির জন্য সঠিক নম্বর লিখুন!");
          return;
        }

        autoGenerateMutation.mutate({
          examName,
          selectedClass,
          selectedSubjects,
          selectedChapters,
          allocations,
          autoTotalMarks,
        });
        return;
      }

      generateMutation.mutate({
        examName,
        selectedClass,
        selectedSubjects,
        selectedChapters,
        questionType,
        totalMarks,
      });
    },
  };
};
