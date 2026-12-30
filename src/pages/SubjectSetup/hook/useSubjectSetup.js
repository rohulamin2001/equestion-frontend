import { CATEGORIES_MAP } from "@/constants/categories";
import { isGroupEnabledClass } from "@/constants/classes";
import { useAcademicConfig } from "@/hooks/useAcademicConfig";
import apiClient from "@/lib/apiClient";
import {
  addCategoryToSequence,
  deriveCategoriesFromSequence,
  removeCategoryFromSequence,
  resolveSubjectSequence,
} from "@/utils/categorySequenceUtils";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export const PREDEFINED_CATEGORIES = CATEGORIES_MAP;

// O(1) lookup map so subject card badges avoid repeated linear .find() scans across 57 categories
export const CATEGORY_BY_VALUE = new Map(
  PREDEFINED_CATEGORIES.map((cat) => [cat.value, cat]),
);

const DEFAULT_CATEGORIES = [
  "MCQ",
  "Creative",
  "ShortAnswer",
  "BroadQuestion",
];

export const TYPE_LABELS = {
  School: "স্কুল (School)",
  College: "কলেজ (College)",
  Madrasah: "মাদ্রাসা (Madrasah)",
};

export const LEVEL_LABELS = {
  Primary: "প্রাথমিক (Primary)",
  Secondary: "মাধ্যমিক (Secondary)",
  "Higher Secondary": "উচ্চমাধ্যমিক (Higher Secondary)",
  Ebtedayee: "ইবতেদায়ী (Ebtedayee)",
  Dakhil: "দাখিল (Dakhil)",
  Alim: "আলিম (Alim)",
};

export const getGroupLabel = (groupName) => {
  switch (groupName) {
    case "Science":
      return "বিজ্ঞান";
    case "Humanities":
      return "মানবিক";
    case "Commerce":
      return "ব্যবসায় শিক্ষা";
    default:
      return "সাধারণ";
  }
};

export function useSubjectSetup() {
  const queryClient = useQueryClient();
  const { allowedClasses, config, isLoading: configLoading } =
    useAcademicConfig();

  // Active filter state (raw user choices)
  const [userSelectedType, setUserSelectedType] = useState(null);
  const [userSelectedLevel, setUserSelectedLevel] = useState(null);
  const [userSelectedClass, setUserSelectedClass] = useState(null);
  const [listVersionFilter, setListVersionFilter] = useState("All");

  // Fallback defaults from config
  const firstAllowed =
    allowedClasses && allowedClasses.length > 0 ? allowedClasses[0] : null;

  // Validate user selection
  const isSelectionValid = allowedClasses.some(
    (c) =>
      c.value === userSelectedClass &&
      c.type === userSelectedType &&
      c.level === userSelectedLevel,
  );

  const selectedType = isSelectionValid
    ? userSelectedType
    : firstAllowed
      ? firstAllowed.type
      : "School";
  const selectedLevel = isSelectionValid
    ? userSelectedLevel
    : firstAllowed
      ? firstAllowed.level
      : "Secondary";
  const selectedClass = isSelectionValid
    ? userSelectedClass
    : firstAllowed
      ? firstAllowed.value
      : "Class 6";

  // Custom setter for class selection
  const setSelectedClass = useCallback(
    (clsVal, targetTypeOverride, targetLevelOverride) => {
      const type =
        targetTypeOverride !== undefined
          ? targetTypeOverride
          : userSelectedType;
      const level =
        targetLevelOverride !== undefined
          ? targetLevelOverride
          : userSelectedLevel;

      const clsObj =
        allowedClasses.find(
          (c) =>
            c.value === clsVal &&
            (type === null || c.type === type) &&
            (level === null || c.level === level),
        ) || allowedClasses.find((c) => c.value === clsVal);

      if (clsObj) {
        setUserSelectedType(clsObj.type);
        setUserSelectedLevel(clsObj.level);
        setUserSelectedClass(clsVal);
      } else {
        setUserSelectedClass(clsVal);
      }
    },
    [allowedClasses, userSelectedLevel, userSelectedType],
  );

  // Form Fields
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectTotalMarks, setSubjectTotalMarks] = useState("");
  const [subjectGroup, setSubjectGroup] = useState("General");
  const [subjectYears, setSubjectYears] = useState(() => [
    new Date().getFullYear(),
  ]);
  const [subjectCategorySequence, setSubjectCategorySequence] = useState(() =>
    DEFAULT_CATEGORIES.map((cat) => ({ primary: cat, orWith: null })),
  );
  const subjectCategories = useMemo(
    () => deriveCategoriesFromSequence(subjectCategorySequence),
    [subjectCategorySequence],
  );

  // Version Field
  const activeVersions =
    config?.versions && config.versions.length > 0
      ? config.versions
      : ["Bangla", "English", "Madrasah"];
  const defaultVersion = activeVersions.includes("Bangla")
    ? "Bangla"
    : activeVersions[0];
  const [userSelectedVersion, setUserSelectedVersion] = useState(null);
  const subjectVersion =
    userSelectedVersion && activeVersions.includes(userSelectedVersion)
      ? userSelectedVersion
      : defaultVersion;
  const setSubjectVersion = setUserSelectedVersion;

  // Modal / Editing states
  const [editingSubject, setEditingSubject] = useState(null);
  const [subjectToDelete, setSubjectToDelete] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const activeTypes = useMemo(
    () => Array.from(new Set(allowedClasses.map((c) => c.type))),
    [allowedClasses],
  );
  const activeLevels = useMemo(
    () =>
      Array.from(
        new Set(
          allowedClasses
            .filter((c) => c.type === selectedType)
            .map((c) => c.level),
        ),
      ),
    [allowedClasses, selectedType],
  );
  const classesForLevel = useMemo(
    () =>
      allowedClasses.filter(
        (c) => c.type === selectedType && c.level === selectedLevel,
      ),
    [allowedClasses, selectedLevel, selectedType],
  );

  const currentClassLabel =
    allowedClasses.find(
      (c) =>
        c.value === selectedClass &&
        c.type === selectedType &&
        c.level === selectedLevel,
    )?.label || selectedClass;

  // Fetch all versions for the selected class once (wait for academicConfig to avoid duplicate fallback calls)
  const {
    data: allSubjectsForClass = [],
    isLoading: subjectsQueryLoading,
    isFetching: subjectsFetching,
  } = useQuery({
    queryKey: ["subjects", selectedType, selectedLevel, selectedClass],
    queryFn: async ({ signal }) => {
      const response = await apiClient.get("/subjects", {
        params: {
          className: selectedClass,
          institutionType: selectedType,
          academicLevel: selectedLevel,
        },
        signal,
      });
      return response.data.subjects;
    },
    enabled: Boolean(selectedClass) && !configLoading,
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  // Client-side version tab filtering -> 0ms instant switching with zero extra network calls
  const subjects = useMemo(() => {
    if (listVersionFilter === "All") return allSubjectsForClass;
    return allSubjectsForClass.filter((s) => s.version === listVersionFilter);
  }, [allSubjectsForClass, listVersionFilter]);

  const subjectsLoading = configLoading || subjectsQueryLoading;

  const resetForm = useCallback(() => {
    setSubjectName("");
    setSubjectCode("");
    setSubjectTotalMarks("");
    setSubjectGroup("General");
    setSubjectYears([new Date().getFullYear()]);
    setSubjectCategorySequence(
      DEFAULT_CATEGORIES.map((cat) => ({ primary: cat, orWith: null })),
    );
    setUserSelectedVersion("Bangla");
  }, []);

  // Add Subject Mutation
  const addSubjectMutation = useMutation({
    mutationFn: async (payload) => {
      return apiClient.post("/subjects", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      toast.success("বিষয় সফলভাবে যুক্ত করা হয়েছে!");
      resetForm();
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "বিষয় যুক্ত করতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Update Subject Mutation
  const updateSubjectMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      return apiClient.put(`/subjects/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      toast.success("বিষয় সফলভাবে আপডেট করা হয়েছে!");
      setIsEditModalOpen(false);
      setEditingSubject(null);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "বিষয় আপডেট করতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Delete Subject Mutation
  const deleteSubjectMutation = useMutation({
    mutationFn: async (id) => {
      return apiClient.delete(`/subjects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      toast.success("বিষয় সফলভাবে মুছে ফেলা হয়েছে!");
      setSubjectToDelete(null);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error || err.message || "বিষয় মুছতে ব্যর্থ হয়েছে",
      );
    },
  });

  const handleAddYear = useCallback((year, isEdit = false) => {
    const y = Number(year);
    if (!y || Number.isNaN(y)) return;
    if (isEdit) {
      setEditingSubject((prev) => {
        if (!prev || prev.years.includes(y)) return prev;
        return {
          ...prev,
          years: [...prev.years, y].sort((a, b) => a - b),
        };
      });
    } else {
      setSubjectYears((prev) => {
        if (prev.includes(y)) return prev;
        return [...prev, y].sort((a, b) => a - b);
      });
    }
  }, []);

  const handleRemoveYear = useCallback((year, isEdit = false) => {
    const y = Number(year);
    if (isEdit) {
      setEditingSubject((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          years: prev.years.filter((item) => item !== y),
        };
      });
    } else {
      setSubjectYears((prev) => prev.filter((item) => item !== y));
    }
  }, []);

  const handleCreateSequenceChange = useCallback((nextSeq) => {
    setSubjectCategorySequence(nextSeq);
  }, []);

  const handleEditSequenceChange = useCallback((nextSeq) => {
    setEditingSubject((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        categorySequence: nextSeq,
        categories: deriveCategoriesFromSequence(nextSeq),
      };
    });
  }, []);

  const handleToggleCreateCategory = useCallback((catVal) => {
    setSubjectCategorySequence((prevSeq) => {
      const exists = prevSeq.some(
        (s) => s.primary === catVal || s.orWith === catVal,
      );
      return exists
        ? removeCategoryFromSequence(prevSeq, catVal)
        : addCategoryToSequence(prevSeq, catVal);
    });
  }, []);

  const handleToggleEditCategory = useCallback((catVal) => {
    setEditingSubject((prev) => {
      if (!prev) return prev;
      const currentSeq = resolveSubjectSequence(prev);
      const exists = currentSeq.some(
        (s) => s.primary === catVal || s.orWith === catVal,
      );
      const nextSeq = exists
        ? removeCategoryFromSequence(currentSeq, catVal)
        : addCategoryToSequence(currentSeq, catVal);
      return {
        ...prev,
        categorySequence: nextSeq,
        categories: deriveCategoriesFromSequence(nextSeq),
      };
    });
  }, []);

  const handleToggleCategory = useCallback(
    (catVal, isEdit = false) => {
      if (isEdit) {
        handleToggleEditCategory(catVal);
      } else {
        handleToggleCreateCategory(catVal);
      }
    },
    [handleToggleCreateCategory, handleToggleEditCategory],
  );

  const handleCreateSubjectSubmit = (e) => {
    e.preventDefault();
    if (!selectedClass) return;
    const isClass9to12 = isGroupEnabledClass(selectedClass);

    addSubjectMutation.mutate({
      className: selectedClass,
      subjectName: subjectName.trim(),
      subjectCode: subjectCode.trim(),
      totalMarks:
        subjectTotalMarks.trim() !== "" ? subjectTotalMarks.trim() : null,
      group: isClass9to12 ? subjectGroup : "General",
      years: subjectYears,
      categories: deriveCategoriesFromSequence(subjectCategorySequence),
      categorySequence: subjectCategorySequence,
      institutionType: selectedType,
      academicLevel: selectedLevel,
      version: subjectVersion,
    });
  };

  const handleEditSubjectSubmit = (e) => {
    e.preventDefault();
    if (!editingSubject) return;
    const isClass9to12 = isGroupEnabledClass(editingSubject.className);

    updateSubjectMutation.mutate({
      id: editingSubject._id,
      payload: {
        className: editingSubject.className,
        subjectName: editingSubject.subjectName.trim(),
        subjectCode: editingSubject.subjectCode.trim(),
        totalMarks:
          editingSubject.totalMarks !== "" && editingSubject.totalMarks != null
            ? String(editingSubject.totalMarks).trim()
            : null,
        group: isClass9to12 ? editingSubject.group : "General",
        years: editingSubject.years,
        categories:
          deriveCategoriesFromSequence(
            resolveSubjectSequence(editingSubject),
          ).length > 0
            ? deriveCategoriesFromSequence(
                resolveSubjectSequence(editingSubject),
              )
            : editingSubject.categories || DEFAULT_CATEGORIES,
        categorySequence: resolveSubjectSequence(editingSubject),
        institutionType: editingSubject.institutionType,
        academicLevel: editingSubject.academicLevel,
        version: editingSubject.version || "Bangla",
      },
    });
  };

  const handleOpenEditModal = useCallback(
    (sub) => {
      const resolvedSeq = resolveSubjectSequence(sub);
      const nextSeq =
        resolvedSeq.length > 0
          ? resolvedSeq
          : DEFAULT_CATEGORIES.map((cat) => ({ primary: cat, orWith: null }));
      setEditingSubject({
        ...sub,
        categories: deriveCategoriesFromSequence(nextSeq),
        categorySequence: nextSeq,
        version: sub.version || defaultVersion,
      });
      setIsEditModalOpen(true);
    },
    [defaultVersion],
  );

  const handleTypeChange = useCallback(
    (type) => {
      setUserSelectedType(type);
      const lvls = Array.from(
        new Set(
          allowedClasses.filter((c) => c.type === type).map((c) => c.level),
        ),
      );
      if (lvls.length > 0) {
        setUserSelectedLevel(lvls[0]);
        const cls = allowedClasses.filter(
          (c) => c.type === type && c.level === lvls[0],
        );
        if (cls.length > 0) setSelectedClass(cls[0].value, type, lvls[0]);
      }
    },
    [allowedClasses, setSelectedClass],
  );

  const handleLevelChange = useCallback(
    (level) => {
      setUserSelectedLevel(level);
      const cls = allowedClasses.filter(
        (c) => c.type === selectedType && c.level === level,
      );
      if (cls.length > 0) setSelectedClass(cls[0].value, selectedType, level);
    },
    [allowedClasses, selectedType, setSelectedClass],
  );

  const isClass9to12 = isGroupEnabledClass(selectedClass);

  return {
    // Filter state & derived
    allowedClasses,
    selectedType,
    setSelectedType: setUserSelectedType,
    selectedLevel,
    setSelectedLevel: setUserSelectedLevel,
    selectedClass,
    setSelectedClass,
    activeTypes,
    activeLevels,
    classesForLevel,
    currentClassLabel,
    handleTypeChange,
    handleLevelChange,
    listVersionFilter,
    setListVersionFilter,

    // Form fields
    subjectName,
    setSubjectName,
    subjectCode,
    setSubjectCode,
    subjectTotalMarks,
    setSubjectTotalMarks,
    subjectGroup,
    setSubjectGroup,
    subjectYears,
    subjectCategories,
    subjectCategorySequence,
    subjectVersion,
    setSubjectVersion,
    config,

    // Modal / editing state
    editingSubject,
    setEditingSubject,
    subjectToDelete,
    setSubjectToDelete,
    isEditModalOpen,
    setIsEditModalOpen,

    // Data
    subjects,
    subjectsLoading,
    subjectsFetching,

    // Mutations
    addSubjectMutation,
    updateSubjectMutation,
    deleteSubjectMutation,

    // Handlers
    handleAddYear,
    handleRemoveYear,
    handleToggleCategory,
    handleToggleCreateCategory,
    handleToggleEditCategory,
    handleCreateSequenceChange,
    handleEditSequenceChange,
    resetForm,
    handleCreateSubjectSubmit,
    handleEditSubjectSubmit,
    handleOpenEditModal,

    // Derived
    isClass9to12,
  };
}
