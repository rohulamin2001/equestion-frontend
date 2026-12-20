import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { GENERATOR_CLASSES as classes } from "../../../constants/classes";
import { useUserContext } from "../../../context/UserContext";
import apiClient from "../../../lib/apiClient";
import {
  collectClassesFromSubscription,
  doesSubscriptionUnlockSubject,
} from "../../../utils/subscriptionAccess";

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
  const [totalMarks, setTotalMarks] = useState("");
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
      collectClassesFromSubscription(sub, clsSet);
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
    setTotalMarks("");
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
      setTotalMarks("");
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

    const subjectId = (
      subject.subjectId?._id ||
      subject.subjectId ||
      ""
    ).toString();
    const subjectName =
      subject.subjectName || subject.subjectId?.subjectName || "";
    const subjectVersion = subject.version || "Bangla";
    const subjectClassName =
      subject.className || subject.subjectId?.className || selectedClass;

    return userSubs.some((sub) =>
      doesSubscriptionUnlockSubject(sub, {
        subjectId,
        subjectName,
        subjectClassName,
        subjectVersion,
      }),
    );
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
          totalMarks: parseInt(totalMarks, 10),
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

      const parsedTotalMarks = parseInt(totalMarks, 10);
      if (
        !String(totalMarks).trim() ||
        Number.isNaN(parsedTotalMarks) ||
        parsedTotalMarks <= 0
      ) {
        toast.error("দয়া করে সঠিক নম্বর প্রবেশ করান!");
        return;
      }

      generateMutation.mutate({
        examName,
        selectedClass,
        selectedSubjects,
        selectedChapters,
        questionType,
        totalMarks: parsedTotalMarks,
      });
    },
  };
};
