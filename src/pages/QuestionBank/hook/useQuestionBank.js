import { CATEGORIES_MAP } from "@/constants/categories";
import { useUserContext } from "@/context/UserContext";
import { useQuestionManagement } from "@/hooks/useQuestionManagement";
import apiClient from "@/lib/apiClient";
import { useQuestionHierarchy } from "@/pages/MyQuestions/hook/useQuestionHierarchy";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export function useQuestionBank() {

  // Fetch stats from backend
  const { data: statsData } = useQuery({
    queryKey: ["questionStats"],
    queryFn: async () => {
      const response = await apiClient.get("/questions/stats");
      return response.data;
    },
  });

  const stats = statsData?.stats || {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    school: 0,
    college: 0,
    madrasah: 0,
  };
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [pageSize, setPageSizeState] = useState(10);
  const qm = useQuestionManagement({ isPersonalOnly: false, pageSize });
  const { userProfile, role } = useUserContext();
  const currentRole = role || userProfile?.role;
  const canFilterByCreator = ["Super Admin", "Admin"].includes(currentRole);

  const creatorIdParam = searchParams.get("creatorId") || "";
  const startDateParam = searchParams.get("startDate") || "";
  const endDateParam = searchParams.get("endDate") || "";

  // Fetch staff/creator list strictly for Super Admin & Admin
  const { data: staffData } = useQuery({
    queryKey: ["questionBankCreators"],
    queryFn: async () => {
      const res = await apiClient.get("/users/staff");
      return res.data?.staff || [];
    },
    enabled: canFilterByCreator,
    staleTime: 60_000,
  });
  const creatorsList = (staffData || []).filter((u) =>
    ["Super Admin", "Admin", "Content Manager", "Question Creator"].includes(
      u.role,
    ),
  );

  // Hierarchical Folder Navigation (Global Question Bank)
  const hierarchy = useQuestionHierarchy({
    scope: "global",
    onFilterChange: ({
      type,
      className,
      subjectId,
      chapterNumber,
      category,
    }) => {
      if (type !== undefined) qm.setFilterType(type);
      if (className !== undefined) qm.setFilterClass(className);
      if (subjectId !== undefined) qm.setFilterSubjectId(subjectId);
      if (chapterNumber !== undefined)
        qm.setFilterChapter(chapterNumber !== "" ? Number(chapterNumber) : "");
      if (category !== undefined) qm.setFilterCategory(category);
    },
  });

  // Dialog / Modal States
  const [selectedPreviewQuestion, setSelectedPreviewQuestion] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const urlSyncKey = `${creatorIdParam}|${startDateParam}|${endDateParam}`;
  const [showFilters, setShowFilters] = useState(
    Boolean(creatorIdParam || startDateParam || endDateParam),
  );
  const [prevUrlSyncKey, setPrevUrlSyncKey] = useState(
    creatorIdParam || startDateParam || endDateParam ? "" : "||",
  );

  if (canFilterByCreator && urlSyncKey !== prevUrlSyncKey) {
    const prevWasEmpty = !prevUrlSyncKey || prevUrlSyncKey === "||";
    setPrevUrlSyncKey(urlSyncKey);
    qm.setFilterCreatorId(creatorIdParam);
    qm.setFilterStartDate(startDateParam);
    qm.setFilterEndDate(endDateParam);
    if (prevWasEmpty && (creatorIdParam || startDateParam || endDateParam)) {
      setShowFilters(true);
    }
  }

  const updateUrlParam = (key, value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  };

  const handleFilterCreatorChange = (value) => {
    qm.setFilterCreatorId(value);
    updateUrlParam("creatorId", value);
  };

  const handleFilterStartDateChange = (value) => {
    qm.setFilterStartDate(value);
    updateUrlParam("startDate", value);
  };

  const handleFilterEndDateChange = (value) => {
    qm.setFilterEndDate(value);
    updateUrlParam("endDate", value);
  };

  const handleClearDateFilters = () => {
    qm.setFilterStartDate("");
    qm.setFilterEndDate("");
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("startDate");
        next.delete("endDate");
        return next;
      },
      { replace: true },
    );
  };
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);

  const handleToggleSelect = (id) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Fetch global questions from pages
  const {
    data: questionsData,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = qm.questionsQuery;

  const questions = questionsData?.pages
    ? questionsData.pages.flatMap((p) => p.questions)
    : [];

  const filterActiveTypes = Array.from(
    new Set(qm.allowedClasses.map((c) => c.type)),
  );
  const filterActiveLevels = qm.filterType
    ? Array.from(
        new Set(
          qm.allowedClasses
            .filter((c) => c.type === qm.filterType)
            .map((c) => c.level),
        ),
      )
    : Array.from(new Set(qm.allowedClasses.map((c) => c.level)));
  const filterActiveClasses = Array.from(
    new Map(
      qm.allowedClasses
        .filter((c) => {
          const typeMatch = !qm.filterType || c.type === qm.filterType;
          const levelMatch = !qm.filterLevel || c.level === qm.filterLevel;
          return typeMatch && levelMatch;
        })
        .map((c) => [c.value, c])
    ).values()
  );

  const handleFilterTypeChange = (type) => {
    qm.setFilterType(type);
    if (!type) {
      qm.setFilterLevel("");
      qm.setFilterClass("");
      qm.setFilterSubjectId("");
      qm.setFilterChapter("");
      return;
    }
    const levels = Array.from(
      new Set(
        qm.allowedClasses.filter((c) => c.type === type).map((c) => c.level),
      ),
    );
    if (levels.length > 0) {
      const firstLevel = levels[0];
      qm.setFilterLevel(firstLevel);
      const classes = qm.allowedClasses.filter(
        (c) => c.type === type && c.level === firstLevel,
      );
      if (classes.length > 0) {
        qm.setFilterClass(classes[0].value, type, firstLevel);
        qm.setFilterSubjectId("");
        qm.setFilterChapter("");
      }
    }
  };

  const handleFilterLevelChange = (level) => {
    qm.setFilterLevel(level);
    if (!level) {
      qm.setFilterClass("");
      qm.setFilterSubjectId("");
      qm.setFilterChapter("");
      return;
    }
    const classes = qm.allowedClasses.filter(
      (c) => c.type === qm.filterType && c.level === level,
    );
    if (classes.length > 0) {
      qm.setFilterClass(classes[0].value, qm.filterType, level);
      qm.setFilterSubjectId("");
      qm.setFilterChapter("");
    }
  };

  // Active subjects & chapters for filters based on selected class
  const filterSubjects = qm.syllabusList.filter((s) => {
    const typeMatch = !qm.filterType || s.institutionType === qm.filterType;
    const levelMatch = !qm.filterLevel || s.academicLevel === qm.filterLevel;
    const classMatch = !qm.filterClass || s.className === qm.filterClass;
    return typeMatch && levelMatch && classMatch;
  });
  const selectedSyllabusObj = qm.syllabusList.find(
    (s) => s._id === qm.filterSubjectId,
  );
  const filterChapters = selectedSyllabusObj?.chapters || [];

  // Reset filters
  const handleResetFilters = () => {
    qm.setFilterType("");
    qm.setFilterLevel("");
    qm.setFilterClass("");
    qm.setFilterSubjectId("");
    qm.setFilterChapter("");
    qm.setFilterCategory("");
    qm.setFilterDifficulty("");
    qm.setFilterSearch("");
    qm.setFilterVersion("");
    qm.setFilterCreatorId("");
    qm.setFilterStartDate("");
    qm.setFilterEndDate("");
    if (
      searchParams.has("creatorId") ||
      searchParams.has("startDate") ||
      searchParams.has("endDate")
    ) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("creatorId");
          next.delete("startDate");
          next.delete("endDate");
          return next;
        },
        { replace: true },
      );
    }
  };

  // Trigger edit question
  const handleEdit = (question) => {
    navigate("/dashboard/add-question", { state: { editQuestion: question } });
  };

  // Trigger delete question
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmId) return;
    try {
      await qm.deleteQuestionMutation.mutateAsync(deleteConfirmId);
      setDeleteConfirmId(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Check management permission (creator or Super Admin / Admin)
  const canManageQuestion = (q) => {
    if (!q || !userProfile) return false;
    const isCreator =
      q.creatorId?._id === userProfile._id || q.creatorId === userProfile._id;
    const isAdmin = ["Super Admin", "Admin"].includes(role);
    return isCreator || isAdmin;
  };

  // Bengali Date helper
  const formatBengaliDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("bn-BD", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Get active categories dynamically based on selected class/level/subject configuration
  const getActiveCategories = () => {
    if (qm.filterClass && filterSubjects.length === 0) {
      return [];
    }
    if (!qm.filterClass) {
      return [
        { value: "MCQ", label: "বহুনির্বাচনি (MCQ)" },
        { value: "Creative", label: "সৃজনশীল প্রশ্ন (CQ)" },
        { value: "ShortAnswer", label: "সংক্ষিপ্ত প্রশ্ন" },
        { value: "FillInBlanks", label: "শূন্যস্থান পূরণ" },
        { value: "Matching", label: "মিলকরণ" },
        { value: "BroadQuestion", label: "রচনামূলক প্রশ্ন" },
      ];
    }
    if (qm.filterSubjectId && selectedSyllabusObj) {
      const subjectCats = selectedSyllabusObj?.subjectId?.categories || [];
      if (subjectCats.length > 0) {
        return subjectCats.map((catVal) => {
          const matched = CATEGORIES_MAP.find((c) => c.value === catVal);
          return matched || { value: catVal, label: catVal };
        });
      }
    }

    const activeSyllabuses = qm.syllabusList.filter(
      (s) =>
        s.className === qm.filterClass &&
        s.institutionType === qm.filterType &&
        s.academicLevel === qm.filterLevel,
    );

    const catSet = new Set();
    activeSyllabuses.forEach((s) => {
      const cats = s.subjectId?.categories || [];
      cats.forEach((c) => catSet.add(c));
    });

    if (catSet.size > 0) {
      return Array.from(catSet).map((catVal) => {
        const matched = CATEGORIES_MAP.find((c) => c.value === catVal);
        return matched || { value: catVal, label: catVal };
      });
    }

    const isPrimary = ["Primary", "Ebtedayee"].includes(qm.filterLevel);
    return isPrimary
      ? [
          { value: "MCQ", label: "বহুনির্বাচনি (MCQ)" },
          { value: "ShortAnswer", label: "সংক্ষিপ্ত প্রশ্ন" },
          { value: "FillInBlanks", label: "শূন্যস্থান পূরণ" },
          { value: "Matching", label: "মিলকরণ" },
          { value: "BroadQuestion", label: "রচনামূলক প্রশ্ন" },
        ]
      : [
          { value: "MCQ", label: "বহুনির্বাচনি (MCQ)" },
          { value: "Creative", label: "সৃজনশীল প্রশ্ন (CQ)" },
          { value: "ShortAnswer", label: "সংক্ষিপ্ত প্রশ্ন" },
          { value: "BroadQuestion", label: "রচনামূলক প্রশ্ন" },
        ];
  };

  // Count Statistics
  const totalCount =
    questionsData?.pages?.[0]?.pagination?.total || questions.length;
  const mcqCount = questions.filter((q) => q.category === "MCQ").length;
  const creativeCount = questions.filter(
    (q) => q.category === "Creative",
  ).length;
  const otherCount = questions.length - mcqCount - creativeCount;

  const setPageSize = (size) => {
    setPageSizeState(size);
  };

  const visibleQuestions = questions;
  const hasMore = hasNextPage;

  return {
    hierarchy,
    navigate,
    qm,
    role,
    questions,
    isLoading,
    isError,
    refetch,
    selectedPreviewQuestion,
    setSelectedPreviewQuestion,
    deleteConfirmId,
    setDeleteConfirmId,
    showFilters,
    setShowFilters,
    selectedQuestionIds,
    setSelectedQuestionIds,
    handleToggleSelect,
    filterActiveTypes,
    filterActiveLevels,
    filterActiveClasses,
    handleFilterTypeChange,
    handleFilterLevelChange,
    filterSubjects,
    selectedSyllabusObj,
    filterChapters,
    handleResetFilters,
    handleFilterCreatorChange,
    handleFilterStartDateChange,
    handleFilterEndDateChange,
    handleClearDateFilters,
    handleEdit,
    handleDeleteConfirm,
    canManageQuestion,
    formatBengaliDate,
    getActiveCategories,
    totalCount,
    mcqCount,
    creativeCount,
    otherCount,
    stats,
    // Pagination & Infinite Scroll exports
    pageSize,
    setPageSize,
    visibleQuestions,
    hasMore,
    fetchNextPage,
    isFetchingNextPage,
    canFilterByCreator,
    creatorsList,
  };
}
