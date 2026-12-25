import { CATEGORIES_MAP } from "@/constants/categories";
import { useUserContext } from "@/context/UserContext";
import { useQuestionManagement } from "@/hooks/useQuestionManagement";
import apiClient from "@/lib/apiClient";
import { useQuestionHierarchy } from "@/pages/MyQuestions/hook/useQuestionHierarchy";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const VALID_STATUSES = ["Pending", "Approved", "Rejected"];

export function useQuestionApproval() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const { userProfile, role } = useUserContext();
  const currentRole = role || userProfile?.role;
  const canFilterByCreator = ["Super Admin", "Admin"].includes(currentRole);
  const canFilterByDate = ["Super Admin", "Admin", "Content Manager"].includes(
    currentRole,
  );
  const statusParam = searchParams.get("status");
  const creatorIdParam = searchParams.get("creatorId") || "";
  const startDateParam = searchParams.get("startDate") || "";
  const endDateParam = searchParams.get("endDate") || "";
  const initialStatus = VALID_STATUSES.includes(statusParam)
    ? statusParam
    : "Pending";
  const [filterStatus, setFilterStatus] = useState(initialStatus);
  const [prevStatusParam, setPrevStatusParam] = useState(statusParam);
  const [pageSize, setPageSize] = useState(10);

  if (statusParam !== prevStatusParam) {
    setPrevStatusParam(statusParam);
    if (statusParam && VALID_STATUSES.includes(statusParam)) {
      setFilterStatus(statusParam);
    }
  }

  const qm = useQuestionManagement({
    isPersonalOnly: false,
    pageSize,
    skipFetch: true,
  });

  // Fetch staff/creator list strictly for Super Admin & Admin (matches /users/staff guard)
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

  // Hierarchical Folder Navigation (Unrestricted / All Questions for Approval)
  const hierarchy = useQuestionHierarchy({
    scope: "all",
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

  const urlSyncKey = `${creatorIdParam}|${startDateParam}|${endDateParam}`;
  const [showFilters, setShowFilters] = useState(
    Boolean(
      (canFilterByCreator && creatorIdParam) ||
        (canFilterByDate && (startDateParam || endDateParam)),
    ),
  );
  const [prevUrlSyncKey, setPrevUrlSyncKey] = useState(
    creatorIdParam || startDateParam || endDateParam ? "" : "||",
  );
  const [selectedPreviewQuestion, setSelectedPreviewQuestion] = useState(null);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
  const [bulkApproveConfirmOpen, setBulkApproveConfirmOpen] = useState(false);
  const [bulkRejectConfirmOpen, setBulkRejectConfirmOpen] = useState(false);
  const [bulkRejectionReason, setBulkRejectionReason] = useState("");

  if (urlSyncKey !== prevUrlSyncKey) {
    const prevWasEmpty = !prevUrlSyncKey || prevUrlSyncKey === "||";
    setPrevUrlSyncKey(urlSyncKey);
    const nextCreator = canFilterByCreator ? creatorIdParam : "";
    const nextStart = canFilterByDate ? startDateParam : "";
    const nextEnd = canFilterByDate ? endDateParam : "";
    qm.setFilterCreatorId(nextCreator);
    qm.setFilterStartDate(nextStart);
    qm.setFilterEndDate(nextEnd);
    if (prevWasEmpty && (nextCreator || nextStart || nextEnd)) {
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

  // Stats query
  const { data: statsData, refetch: refetchStats } = useQuery({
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
  };

  // Infinite query for questions matching 8 parameters of Question Bank
  const {
    data: questionsData,
    isLoading,
    isError,
    refetch: refetchQuestions,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: [
      "approvalQuestionsList",
      filterStatus,
      qm.filterType,
      qm.filterLevel,
      qm.filterClass,
      qm.filterSubjectId,
      qm.filterChapter,
      qm.filterCategory,
      qm.filterDifficulty,
      qm.filterSearch,
      qm.filterVersion,
      canFilterByCreator ? qm.filterCreatorId : "",
      canFilterByDate ? qm.filterStartDate : "",
      canFilterByDate ? qm.filterEndDate : "",
      pageSize,
      qm.sortOrder,
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam = 1 }) => {
      const params = {
        page: pageParam,
        limit: pageSize,
        status: filterStatus,
        sortOrder: qm.sortOrder,
      };
      if (qm.filterType) params.institutionType = qm.filterType;
      if (qm.filterLevel) params.academicLevel = qm.filterLevel;
      if (qm.filterClass) params.className = qm.filterClass;
      if (qm.filterSubjectId) params.subjectId = qm.filterSubjectId;
      if (qm.filterChapter) params.chapterNumber = qm.filterChapter;
      if (qm.filterCategory) params.category = qm.filterCategory;
      if (qm.filterDifficulty) params.difficulty = qm.filterDifficulty;
      if (qm.filterSearch) params.search = qm.filterSearch;
      if (qm.filterVersion) params.version = qm.filterVersion;
      if (canFilterByCreator && qm.filterCreatorId) {
        params.creatorId = qm.filterCreatorId;
      }
      if (canFilterByDate && qm.filterStartDate) {
        params.startDate = qm.filterStartDate;
      }
      if (canFilterByDate && qm.filterEndDate) {
        params.endDate = qm.filterEndDate;
      }

      const response = await apiClient.get("/questions", { params });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      const { page, pages } = lastPage.pagination || {};
      return page < pages ? page + 1 : undefined;
    },
  });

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
        .map((c) => [c.value, c]),
    ).values(),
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

  // Status update mutation (Approve/Reject)
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, rejectionReason }) => {
      const response = await apiClient.patch(`/questions/${id}/status`, {
        status,
        rejectionReason,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questionStats"] });
      queryClient.invalidateQueries({ queryKey: ["approvalQuestionsList"] });
      queryClient.invalidateQueries({ queryKey: ["questionHierarchyStats"] });
      refetchStats();
      refetchQuestions();
      hierarchy.refetch();
      toast.success("প্রশ্নের স্ট্যাটাস সফলভাবে আপডেট করা হয়েছে!");
      setSelectedPreviewQuestion(null);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "স্ট্যাটাস আপডেট করতে ব্যর্থ হয়েছে",
      );
    },
  });

  const handleUpdateStatus = (id, newStatus, rejectionReason) => {
    updateStatusMutation.mutate({ id, status: newStatus, rejectionReason });
  };

  // Bulk selection & status mutation helpers
  const bulkStatusMutation = useMutation({
    mutationFn: async ({ questionIds, status, rejectionReason }) => {
      const response = await apiClient.patch("/questions/bulk-status", {
        questionIds,
        status,
        ...(rejectionReason ? { rejectionReason } : {}),
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["questionStats"] });
      queryClient.invalidateQueries({ queryKey: ["approvalQuestionsList"] });
      queryClient.invalidateQueries({ queryKey: ["questionHierarchyStats"] });
      refetchStats();
      refetchQuestions();
      hierarchy.refetch();
      toast.success(data?.message || "প্রশ্নগুলোর স্ট্যাটাস আপডেট হয়েছে!");
      setSelectedQuestionIds([]);
      setBulkApproveConfirmOpen(false);
      setBulkRejectConfirmOpen(false);
      setBulkRejectionReason("");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "বাল্ক স্ট্যাটাস আপডেট করতে ব্যর্থ হয়েছে",
      );
    },
  });

  const handleToggleSelect = (id) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleToggleGroupSelect = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    setSelectedQuestionIds((prev) => {
      const allSelected = ids.every((id) => prev.includes(id));
      if (allSelected) {
        const removeSet = new Set(ids);
        return prev.filter((id) => !removeSet.has(id));
      }
      return Array.from(new Set([...prev, ...ids]));
    });
  };

  const visiblePendingIds = questions
    .filter((q) => q.status === "Pending")
    .map((q) => q._id);
  const allVisiblePendingSelected =
    visiblePendingIds.length > 0 &&
    visiblePendingIds.every((id) => selectedQuestionIds.includes(id));

  const handleToggleSelectAllPending = () => {
    if (visiblePendingIds.length === 0) return;
    setSelectedQuestionIds((prev) => {
      if (allVisiblePendingSelected) {
        const removeSet = new Set(visiblePendingIds);
        return prev.filter((id) => !removeSet.has(id));
      }
      return Array.from(new Set([...prev, ...visiblePendingIds]));
    });
  };

  const handleClearSelection = () => {
    setSelectedQuestionIds([]);
  };

  const handleBulkApproveConfirm = () => {
    if (selectedQuestionIds.length === 0) return;
    bulkStatusMutation.mutate({
      questionIds: selectedQuestionIds,
      status: "Approved",
    });
  };

  const handleBulkRejectConfirm = () => {
    if (selectedQuestionIds.length === 0) return;
    bulkStatusMutation.mutate({
      questionIds: selectedQuestionIds,
      status: "Rejected",
      rejectionReason: bulkRejectionReason.trim(),
    });
  };

  const handleSetFilterStatus = (nextStatus) => {
    setFilterStatus(nextStatus);
    setSelectedQuestionIds([]);
  };

  // Intersection Observer for Infinite Scroll
  const observerRef = useRef(null);
  useEffect(() => {
    if (!observerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, fetchNextPage, isFetchingNextPage]);

  // Reset all filters
  const handleResetFilters = () => {
    hierarchy.resetToRoot();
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
    setSelectedQuestionIds([]);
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

  const hasActiveFilters =
    qm.filterType ||
    qm.filterLevel ||
    qm.filterClass ||
    qm.filterSubjectId ||
    qm.filterChapter ||
    qm.filterCategory ||
    qm.filterDifficulty ||
    qm.filterSearch ||
    qm.filterVersion ||
    (canFilterByCreator && qm.filterCreatorId) ||
    (canFilterByDate && (qm.filterStartDate || qm.filterEndDate)) ||
    hierarchy.currentLevel > 0;

  return {
    filterStatus,
    setFilterStatus: handleSetFilterStatus,
    pageSize,
    setPageSize,
    qm,
    showFilters,
    setShowFilters,
    selectedPreviewQuestion,
    setSelectedPreviewQuestion,
    selectedQuestionIds,
    bulkApproveConfirmOpen,
    setBulkApproveConfirmOpen,
    bulkRejectConfirmOpen,
    setBulkRejectConfirmOpen,
    bulkRejectionReason,
    setBulkRejectionReason,
    bulkStatusMutation,
    handleToggleSelect,
    handleToggleGroupSelect,
    visiblePendingIds,
    allVisiblePendingSelected,
    handleToggleSelectAllPending,
    handleClearSelection,
    handleBulkApproveConfirm,
    handleBulkRejectConfirm,
    stats,
    questions,
    isLoading,
    isError,
    refetchQuestions,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    filterActiveTypes,
    filterActiveLevels,
    filterActiveClasses,
    handleFilterTypeChange,
    handleFilterLevelChange,
    filterSubjects,
    selectedSyllabusObj,
    filterChapters,
    updateStatusMutation,
    handleUpdateStatus,
    observerRef,
    handleResetFilters,
    handleFilterCreatorChange,
    handleFilterStartDateChange,
    handleFilterEndDateChange,
    handleClearDateFilters,
    canFilterByCreator,
    canFilterByDate,
    creatorsList,
    getActiveCategories,
    hasActiveFilters,
    hierarchy,
  };
}
