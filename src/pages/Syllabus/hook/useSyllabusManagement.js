import { isGroupEnabledClass } from "@/constants/classes";
import { useUserContext } from "@/context/UserContext";
import { useAcademicConfig } from "@/hooks/useAcademicConfig";
import apiClient from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { toast } from "sonner";

let chapterKeySeq = 1;
const createChapterKey = () => `ch-${chapterKeySeq++}`;

const createEmptyChapter = (chapterNumber = 1) => ({
  _localKey: createChapterKey(),
  chapterNumber,
  chapterName: "",
  topicsString: "",
});

export function useSyllabusManagement() {
  const { role: userRole } = useUserContext();
  const queryClient = useQueryClient();
  const {
    allowedClasses,
    config,
    isLoading: configLoading,
  } = useAcademicConfig();

  // Active filter state - Derived State Pattern
  const [userSelectedType, setUserSelectedType] = useState(null);
  const [userSelectedLevel, setUserSelectedLevel] = useState(null);
  const [userSelectedClass, setUserSelectedClass] = useState(null);

  const firstAllowed =
    allowedClasses && allowedClasses.length > 0 ? allowedClasses[0] : null;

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

  const setSelectedType = setUserSelectedType;
  const setSelectedLevel = setUserSelectedLevel;
  const setSelectedClass = (
    clsVal,
    targetTypeOverride = null,
    targetLevelOverride = null,
  ) => {
    const targetType =
      targetTypeOverride !== null
        ? targetTypeOverride
        : userSelectedType || selectedType;
    const targetLevel =
      targetLevelOverride !== null
        ? targetLevelOverride
        : userSelectedLevel || selectedLevel;
    const clsObj = allowedClasses.find(
      (c) =>
        c.value === clsVal && c.type === targetType && c.level === targetLevel,
    );
    if (clsObj) {
      setUserSelectedType(clsObj.type);
      setUserSelectedLevel(clsObj.level);
      setUserSelectedClass(clsVal);
    } else {
      const fallbackObj = allowedClasses.find((c) => c.value === clsVal);
      if (fallbackObj) {
        setUserSelectedType(fallbackObj.type);
        setUserSelectedLevel(fallbackObj.level);
        setUserSelectedClass(clsVal);
      } else {
        setUserSelectedClass(clsVal);
      }
    }
  };

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSyllabus, setEditingSyllabus] = useState(null); // null if creating, contains syllabus object if editing
  const [syllabusToDelete, setSyllabusToDelete] = useState(null); // contains syllabus object to delete

  // Form Fields
  const [formType, setFormTypeState] = useState("School");
  const [formLevel, setFormLevelState] = useState("Secondary");
  const [formClass, setFormClassState] = useState("Class 6");
  const [formSubject, setFormSubject] = useState("");
  const [formSubjectId, setFormSubjectId] = useState("");
  const [formSubjectCode, setFormSubjectCode] = useState("");
  const [formGroup, setFormGroup] = useState("General");
  const [formYears, setFormYears] = useState([new Date().getFullYear()]);

  // Derived / Dynamic Version State
  const activeVersions =
    config?.versions && config.versions.length > 0
      ? config.versions
      : ["Bangla", "English", "Madrasah"];
  const defaultVersion = activeVersions.includes("Bangla")
    ? "Bangla"
    : activeVersions[0];
  const [userFormVersion, setUserFormVersion] = useState(null);
  const formVersion =
    userFormVersion && activeVersions.includes(userFormVersion)
      ? userFormVersion
      : defaultVersion;
  const setFormVersion = (val) => {
    setUserFormVersion(val);
    if (!editingSyllabus) {
      setFormSubject("");
      setFormSubjectId("");
      setFormSubjectCode("");
    }
  };

  const [formChapters, setFormChapters] = useState(() => [
    createEmptyChapter(1),
  ]);

  const setFormType = (val) => {
    setFormTypeState(val);
    if (!editingSyllabus) {
      setFormSubject("");
      setFormSubjectId("");
      setFormSubjectCode("");
      setFormYears([new Date().getFullYear()]);
      if (val === "Madrasah") {
        setUserFormVersion("Madrasah");
      } else if (userFormVersion === "Madrasah") {
        setUserFormVersion("Bangla");
      }
    }
  };

  const setFormLevel = (val) => {
    setFormLevelState(val);
    if (!editingSyllabus) {
      setFormSubject("");
      setFormSubjectId("");
      setFormSubjectCode("");
      setFormYears([new Date().getFullYear()]);
    }
  };

  const setFormClass = (clsVal) => {
    setFormClassState(clsVal);
    if (!editingSyllabus) {
      setFormSubject("");
      setFormSubjectId("");
      setFormSubjectCode("");
      setFormYears([new Date().getFullYear()]);
    }
  };

  // Fetch configured subjects dynamically for the selected Type, Level, Class, Version in the form
  const { data: formSubjects = [], isLoading: subjectsLoading } = useQuery({
    queryKey: ["subjects-form", formType, formLevel, formClass, formVersion],
    queryFn: async () => {
      const response = await apiClient.get("/subjects", {
        params: {
          className: formClass,
          institutionType: formType,
          academicLevel: formLevel,
          version: formVersion,
        },
      });
      return response.data.subjects;
    },
    enabled: isModalOpen && Boolean(formClass),
    staleTime: 5 * 60 * 1000,
  });

  const handleAddYear = (year) => {
    const y = Number(year);
    if (!y || isNaN(y)) return;
    if (formYears.includes(y)) return;
    setFormYears([...formYears, y].sort((a, b) => a - b));
  };

  const handleRemoveYear = (year) => {
    const y = Number(year);
    setFormYears(formYears.filter((item) => item !== y));
  };

  // Fetch Syllabus list query
  const {
    data: syllabusList = [],
    isLoading: loading,
    error: fetchError,
    refetch: fetchSyllabus,
  } = useQuery({
    queryKey: ["syllabusList", selectedType, selectedLevel, selectedClass],
    queryFn: async ({ signal }) => {
      const response = await apiClient.get("/syllabus", {
        params: {
          className: selectedClass,
          institutionType: selectedType,
          academicLevel: selectedLevel,
        },
        signal,
      });
      return response.data.syllabus;
    },
  });

  const error = fetchError
    ? fetchError.response?.data?.error ||
      fetchError.message ||
      "সিলেবাস তালিকা লোড করতে ব্যর্থ হয়েছে"
    : null;

  // Add Syllabus mutation
  const addSyllabusMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await apiClient.post("/syllabus", payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["syllabusList"] });
      toast.success("সিলেবাস সফলভাবে যুক্ত করা হয়েছে!");
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "সিলেবাস যুক্ত করতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Edit Syllabus mutation
  const updateSyllabusMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const response = await apiClient.put(`/syllabus/${id}`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["syllabusList"] });
      toast.success("সিলেবাস সফলভাবে আপডেট করা হয়েছে!");
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "সিলেবাস আপডেট করতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Delete Syllabus mutation
  const deleteSyllabusMutation = useMutation({
    mutationFn: async (id) => {
      await apiClient.delete(`/syllabus/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["syllabusList"] });
      toast.success("সিলেবাস সফলভাবে মুছে ফেলা হয়েছে!");
      setSyllabusToDelete(null);
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "সিলেবাস মুছতে ব্যর্থ হয়েছে",
      );
    },
  });

  // Reset form states
  const resetForm = () => {
    setFormType(selectedType);
    setFormLevel(selectedLevel);
    setFormClass(selectedClass);
    setFormSubject("");
    setFormSubjectId("");
    setFormSubjectCode("");
    setFormGroup("General");
    setFormYears([new Date().getFullYear()]);
    if (selectedType === "Madrasah") {
      setUserFormVersion("Madrasah");
    } else {
      setUserFormVersion(null);
    }
    setFormChapters([createEmptyChapter(1)]);
    setEditingSyllabus(null);
  };

  // Open modal for adding new syllabus
  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // Open modal for editing existing syllabus
  const handleOpenEditModal = (syllabus) => {
    setEditingSyllabus(syllabus);
    setFormType(syllabus.institutionType || "School");
    setFormLevel(syllabus.academicLevel || "Secondary");
    setFormClass(syllabus.className);
    setFormSubject(syllabus.subjectName);
    setFormSubjectId(syllabus.subjectId || "");
    setFormSubjectCode(syllabus.subjectCode || "");
    setFormGroup(syllabus.group || "General");
    setFormYears(
      syllabus.years && syllabus.years.length > 0
        ? syllabus.years
        : [new Date().getFullYear()],
    );
    setUserFormVersion(syllabus.version || "Bangla");

    // Map chapters to include topicsString (semicolon-separated list so commas inside topics stay intact)
    const mappedChapters = (syllabus.chapters || []).map((c) => ({
      _localKey: c._id ? String(c._id) : createChapterKey(),
      chapterNumber: c.chapterNumber,
      chapterName: c.chapterName,
      topicsString: c.topics ? c.topics.join("; ") : "",
    }));
    setFormChapters(
      mappedChapters.length > 0 ? mappedChapters : [createEmptyChapter(1)],
    );
    setIsModalOpen(true);
  };

  // Dynamic form handlers for chapters (stable references for React.memo rows)
  const handleAddChapterField = useCallback(() => {
    setFormChapters((prev) => [...prev, createEmptyChapter(prev.length + 1)]);
  }, []);

  const handleRemoveChapterField = useCallback((index) => {
    setFormChapters((prev) => {
      if (prev.length === 1) {
        return [createEmptyChapter(1)];
      }
      return prev
        .filter((_, i) => i !== index)
        .map((c, i) => ({
          ...c,
          chapterNumber: i + 1, // Re-index chapter numbers
        }));
    });
  }, []);

  const handleChapterFieldChange = useCallback((index, field, value) => {
    setFormChapters((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    );
  }, []);

  // Handle submit form (Add or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Format payload
    const formattedChapters = formChapters
      .filter((c) => c.chapterName.trim()) // filter out empty chapters
      .map((c) => ({
        chapterNumber: Number(c.chapterNumber),
        chapterName: c.chapterName.trim(),
        topics: c.topicsString
          ? c.topicsString
              .split(";")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      }));

    const isClass9to12 = isGroupEnabledClass(formClass);
    const payload = {
      className: formClass,
      subjectId: formSubjectId,
      subjectCode: formSubjectCode,
      subjectName: formSubject.trim(),
      group: isClass9to12 ? formGroup : "General",
      years: formYears,
      chapters: formattedChapters,
      institutionType: formType,
      academicLevel: formLevel,
      version: formVersion,
    };

    if (editingSyllabus) {
      updateSyllabusMutation.mutate({ id: editingSyllabus._id, payload });
    } else {
      addSyllabusMutation.mutate(payload);
    }
  };

  const handleDelete = async () => {
    if (syllabusToDelete) {
      deleteSyllabusMutation.mutate(syllabusToDelete._id);
    }
  };

  const formLoading =
    addSyllabusMutation.isPending || updateSyllabusMutation.isPending;

  return {
    userRole,
    selectedType,
    setSelectedType,
    selectedLevel,
    setSelectedLevel,
    selectedClass,
    setSelectedClass,
    allowedClasses,
    configLoading,
    // Modal & delete states
    isModalOpen,
    setIsModalOpen,
    editingSyllabus,
    syllabusToDelete,
    setSyllabusToDelete,
    // Form fields & setters
    formType,
    setFormType,
    formLevel,
    setFormLevel,
    formClass,
    setFormClass,
    formSubject,
    setFormSubject,
    formSubjectId,
    setFormSubjectId,
    formSubjectCode,
    setFormSubjectCode,
    formSubjects,
    subjectsLoading,
    formGroup,
    setFormGroup,
    formYears,
    setFormYears,
    handleAddYear,
    handleRemoveYear,
    formVersion,
    setFormVersion,
    config,
    formChapters,
    formLoading,
    deletePending: deleteSyllabusMutation.isPending,
    // Data list
    syllabusList,
    loading,
    error,
    refetch: fetchSyllabus,
    // Handlers
    handleOpenAddModal,
    handleOpenEditModal,
    handleAddChapterField,
    handleRemoveChapterField,
    handleChapterFieldChange,
    handleSubmit,
    handleDelete,
  };
}
