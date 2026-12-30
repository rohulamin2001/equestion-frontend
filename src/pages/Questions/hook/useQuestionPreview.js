import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  getCategoryDisplayName,
  isEnglishSubject,
} from "../../../constants/categories";
import { CLASSES_MAP } from "../../../constants/classes";
import { useUserContext } from "../../../context/UserContext.jsx";
import apiClient from "../../../lib/apiClient";
import {
  buildOrderedQuestionGroups,
  reorderOptionsInSlot,
  swapOrPairInSlots,
} from "../../../utils/categorySequenceUtils";
import { validatePasswordPair } from "../../PdfProtect/utils/validatePassword.js";
import { useQuestions } from "./useQuestions";

const DEFAULT_SETTINGS = {
  paperSize: "A4",
  columns: 1,
  columnDivider: true,
  columnDividerWidth: 0.25,
  columnDividerHeight: 100,
  columnDividerColor: "#cbd5e1",
  lineSpacing: 0,
  lineHeight: 1.5,
  columnGap: 15,
  fontSize: 14,
  fontFamily: "SolaimanLipi",
  optionStyle: "()",
  pagePaddingTop: 32,
  pagePaddingBottom: 32,
  pagePaddingLeft: 32,
  pagePaddingRight: 32,
  attachments: {
    answerSheet: false,
    omr: false,
    important: false,
    questionInfo: false,
    studentInfo: false,
    marksGrid: false,
    subjectCode: false,
  },
  metadata: {
    className: true,
    subjectName: true,
    chapterName: false,
    setCode: false,
    programName: false,
    instructions: true,
  },
  branding: {
    logo: false,
    header: false,
    footer: false,
    watermark: false,
    address: false,
  },
  logoSettings: {
    positionType: "simple",
    size: 60,
    opacity: 100,
    position: "left",
    x: 10,
    y: 18,
    logoUrl: null,
  },
  headerSettings: {
    text: "বুস্টার সাজেশন প্যাক",
    fontSize: 22,
    height: 70,
    borderRadius: 8,
    bgColor: "rgba(109,40,217,0.92)",
    textColor: "#ffffff",
    align: "center",
    bold: true,
    italic: false,
    fontFamily: "Ekush",
  },
  footerSettings: {
    text: "সকল প্রশ্নের উত্তর দেওয়া বাধ্যতামূলক | শুভকামনা রইল",
    fontSize: 16,
    height: 50,
    borderRadius: 8,
    bgColor: "rgba(109,40,217,0.92)",
    textColor: "#ffffff",
    align: "center",
    bold: false,
    italic: false,
    fontFamily: "Ekush",
  },
  watermarkSettings: {
    type: "text",
    text: "গভর্নমেন্ট হাই স্কুল",
    imageUrl: null,
    opacity: 15,
    fontSize: 48,
    imageWidth: 200,
    rotation: -30,
    color: "#94a3b8",
  },
};

export function useQuestionPreview() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const targetId =
    (searchParams.get("setId") || "").split(",").filter(Boolean)[0] || "";
  const idsParam =
    searchParams.get("setId") || searchParams.get("setIds") || "";
  const generationSummary = location.state?.generationSummary || null;
  const [swappingQuestionId, setSwappingQuestionId] = useState(null);

  const {
    loadingSets,
    activeSetId,
    setActiveSetId,
    activeSet: dbActiveSet,
    syllabusList,
  } = useQuestions();

  const [layoutSettings, setLayoutSettings] = useState(DEFAULT_SETTINGS);

  const { userProfile } = useUserContext();
  const [activeTab, setActiveTab] = useState("settings");
  const [editingSubjectCode, setEditingSubjectCode] = useState(false);
  const [initializedSetId, setInitializedSetId] = useState(null);
  const [activeSet, setActiveSet] = useState(null);

  const [toolbarVisible, setToolbarVisible] = useState(false);
  const [toolbarPos, setToolbarPos] = useState({ top: 0, left: 0 });
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  if (dbActiveSet && dbActiveSet._id !== initializedSetId) {
    setInitializedSetId(dbActiveSet._id);
    setActiveSet(dbActiveSet);
    if (dbActiveSet.settings) {
      const mergedSettings = {
        ...DEFAULT_SETTINGS,
        ...dbActiveSet.settings,
        optionStyle:
          dbActiveSet.settings?.optionStyle === "●"
            ? "()"
            : dbActiveSet.settings?.optionStyle || "()",
        attachments: {
          ...DEFAULT_SETTINGS.attachments,
          ...(dbActiveSet.settings.attachments || {}),
        },
        metadata: {
          ...DEFAULT_SETTINGS.metadata,
          ...(dbActiveSet.settings.metadata || {}),
        },
        branding: {
          ...DEFAULT_SETTINGS.branding,
          ...(dbActiveSet.settings.branding || {}),
        },
        logoSettings: {
          ...DEFAULT_SETTINGS.logoSettings,
          ...(dbActiveSet.settings.logoSettings || {}),
        },
        headerSettings: {
          ...DEFAULT_SETTINGS.headerSettings,
          ...(dbActiveSet.settings.headerSettings || {}),
        },
        footerSettings: {
          ...DEFAULT_SETTINGS.footerSettings,
          ...(dbActiveSet.settings.footerSettings || {}),
        },
        watermarkSettings: {
          ...DEFAULT_SETTINGS.watermarkSettings,
          ...(dbActiveSet.settings.watermarkSettings || {}),
        },
      };
      setLayoutSettings(mergedSettings);
    }
  }

  const handleEditorActivate = (rect) => {
    setToolbarPos({
      top: Math.max(10, rect.top - 10),
      left: rect.left + rect.width / 2,
    });
    setToolbarVisible(true);
  };

  const handleEditorDeactivate = () => {
    setToolbarVisible(false);
  };

  const questions = activeSet?.questions;
  const questionSlots = activeSet?.questionSlots;
  const groupedQuestions = useMemo(() => {
    if (!questions) return [];

    const isCombinedMode = activeSet?.category === "Combined";
    const targetClasses = CLASSES_MAP.map((c) => c.value);
    const isTargetClass = targetClasses.includes(activeSet?.className);
    const isEnglish = isEnglishSubject(activeSet?.subjectName);

    return buildOrderedQuestionGroups({
      questions,
      questionSlots,
      subject: activeSet?.subjectId,
      isCombinedMode,
      isTargetClass,
      isEnglish,
      fallbackOrder: CATEGORY_ORDER,
      fallbackLabels: CATEGORY_LABELS,
      getDisplayName: getCategoryDisplayName,
    });
  }, [
    questions,
    questionSlots,
    activeSet?.subjectId,
    activeSet?.category,
    activeSet?.className,
    activeSet?.subjectName,
  ]);

  const handleSaveSetField = (field, value) => {
    if (!activeSet) return;
    setActiveSet((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveQuestionEdit = (question, updatedFields) => {
    if (!activeSet) return;

    const updatedQuestions = activeSet.questions.map((q) => {
      if ((q._id || q) === question._id) {
        return {
          ...q,
          ...updatedFields,
          mcqData:
            q.category === "MCQ"
              ? { ...q.mcqData, ...updatedFields.mcqData }
              : undefined,
          creativeData:
            q.category === "Creative"
              ? { ...q.creativeData, ...updatedFields.creativeData }
              : undefined,
          generalData: !["MCQ", "Creative"].includes(q.category)
            ? { ...q.generalData, ...updatedFields.generalData }
            : undefined,
        };
      }
      return q;
    });

    setActiveSet((prev) => ({
      ...prev,
      questions: updatedQuestions,
    }));
  };

  useEffect(() => {
    if (targetId && activeSetId !== targetId) {
      setActiveSetId(targetId);
    }
  }, [targetId, activeSetId, setActiveSetId]);

  const handleSaveSettings = () => {
    // Only local state
  };

  const updateSettingField = (category, field, value) => {
    setLayoutSettings((prev) => {
      let updated;
      if (category) {
        updated = {
          ...prev,
          [category]: {
            ...prev[category],
            [field]: value,
          },
        };
      } else {
        updated = {
          ...prev,
          [field]: value,
        };
      }
      handleSaveSettings(updated);
      return updated;
    });
  };

  const handleRemoveQuestion = (questionId) => {
    if (!activeSet) return;
    const updatedQuestions = activeSet.questions.filter(
      (q) => (q._id || q) !== questionId,
    );
    setActiveSet((prev) => ({
      ...prev,
      questions: updatedQuestions,
    }));
    toast.success("প্রশ্নটি সাময়িকভাবে সরানো হয়েছে");
  };

  const swapQuestionMutation = useMutation({
    mutationFn: async (questionId) => {
      if (!activeSet?._id) {
        throw new Error("প্রশ্ন সেট পাওয়া যায়নি");
      }
      const res = await apiClient.post(
        `/question-sets/${activeSet._id}/swap-question`,
        { questionId },
      );
      return res.data;
    },
    onMutate: (questionId) => {
      setSwappingQuestionId(questionId);
    },
    onSuccess: (data) => {
      if (data?.questionSet) {
        setActiveSet(data.questionSet);
      }
      queryClient.invalidateQueries({ queryKey: ["questionSets"] });
      toast.success(data?.message || "প্রশ্নটি সফলভাবে বদলানো হয়েছে!");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error ||
          err.message ||
          "প্রশ্নটি বদলাতে ব্যর্থ হয়েছে",
      );
    },
    onSettled: () => {
      setSwappingQuestionId(null);
    },
  });

  const handleSwapQuestion = (questionId) => {
    if (!questionId || swappingQuestionId) return;
    swapQuestionMutation.mutate(questionId);
  };

  const handleSwapOrPair = async (
    slotIndex,
    primaryQuestionId,
    orQuestionId,
  ) => {
    if (!activeSet?._id) return;
    const nextSlots = swapOrPairInSlots(
      activeSet.questionSlots || [],
      slotIndex,
      primaryQuestionId,
      orQuestionId,
    );
    const prevSlots = activeSet.questionSlots || [];
    setActiveSet((prev) => ({
      ...prev,
      questionSlots: nextSlots,
    }));
    try {
      const res = await apiClient.put(`/question-sets/${activeSet._id}`, {
        questionSlots: nextSlots,
      });
      if (res.data?.questionSet) {
        setActiveSet(res.data.questionSet);
      }
      queryClient.invalidateQueries({ queryKey: ["questionSets"] });
      toast.success("(ক) ও (খ) সফলভাবে অদল-বদল করা হয়েছে!");
    } catch (err) {
      setActiveSet((prev) => ({
        ...prev,
        questionSlots: prevSlots,
      }));
      toast.error(
        err.response?.data?.error || "অদল-বদল সংরক্ষণ করতে ব্যর্থ হয়েছে",
      );
    }
  };

  const handleReorderOrOptions = async (
    slotIndex,
    orderedIds,
    fromIdx,
    toIdx,
  ) => {
    if (!activeSet?._id) return;
    const nextSlots = reorderOptionsInSlot(
      activeSet.questionSlots || [],
      slotIndex,
      orderedIds,
      fromIdx,
      toIdx,
    );
    const prevSlots = activeSet.questionSlots || [];
    setActiveSet((prev) => ({
      ...prev,
      questionSlots: nextSlots,
    }));
    try {
      const res = await apiClient.put(`/question-sets/${activeSet._id}`, {
        questionSlots: nextSlots,
      });
      if (res.data?.questionSet) {
        setActiveSet(res.data.questionSet);
      }
      queryClient.invalidateQueries({ queryKey: ["questionSets"] });
      toast.success("অথবা ক্রম সফলভাবে আপডেট করা হয়েছে!");
    } catch (err) {
      setActiveSet((prev) => ({
        ...prev,
        questionSlots: prevSlots,
      }));
      toast.error(
        err.response?.data?.error || "ক্রম সংরক্ষণ করতে ব্যর্থ হয়েছে",
      );
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async (
    activeFont = "SolaimanLipi",
    userPassword = "",
  ) => {
    if (isDownloadingPdf) return false;
    const paperElement = document.getElementById("question-paper-printable");
    if (!paperElement) {
      toast.error("প্রশ্নপত্র প্রিভিউ খুঁজে পাওয়া যায়নি।");
      return false;
    }

    if (userPassword) {
      const pwdCheck = validatePasswordPair(userPassword, userPassword);
      if (!pwdCheck.valid) {
        toast.error(pwdCheck.message);
        return false;
      }
    }

    setIsDownloadingPdf(true);
    const toastId = toast.loading(
      userPassword
        ? "AES-256 পাসওয়ার্ডসহ সুরক্ষিত PDF তৈরি হচ্ছে..."
        : "PDF তৈরি হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...",
    );
    // Let React paint the disabled spinner button and toast before heavy capture begins
    await new Promise((resolve) => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "visible" &&
        typeof requestAnimationFrame === "function"
      ) {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      } else {
        setTimeout(resolve, 0);
      }
    });
    try {
      const { exportQuestionPaperPdf } = await import(
        "../utils/exportQuestionPaperPdf"
      );
      await exportQuestionPaperPdf({
        paperElement,
        layoutSettings,
        activeSet,
        activeFont,
        userPassword,
      });
      toast.success(
        userPassword
          ? "পাসওয়ার্ডসহ সুরক্ষিত PDF ডাউনলোড শুরু হয়েছে!"
          : "প্রশ্নপত্র সফলভাবে PDF হিসেবে ডাউনলোড হয়েছে!",
        { id: toastId },
      );
      return true;
    } catch (err) {
      console.error("PDF export failed:", err?.message || "PDF export failed");
      toast.error(
        err?.message ||
          "PDF তৈরি করতে সমস্যা হয়েছে। প্রিন্ট অপশন ব্যবহার করে দেখতে পারেন।",
        { id: toastId },
      );
      return false;
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleGoBackToSelect = () => {
    navigate(
      `/dashboard/questions/select?setId=${activeSetId}&setIds=${idsParam}`,
    );
  };

  return {
    loadingSets,
    activeSet,
    layoutSettings,
    activeTab,
    setActiveTab,
    editingSubjectCode,
    setEditingSubjectCode,
    toolbarVisible,
    toolbarPos,
    groupedQuestions,
    handleEditorActivate,
    handleEditorDeactivate,
    handleSaveSetField,
    handleSaveQuestionEdit,
    updateSettingField,
    handleRemoveQuestion,
    handleSwapQuestion,
    handleSwapOrPair,
    handleReorderOrOptions,
    swappingQuestionId,
    generationSummary,
    handlePrint,
    handleDownloadPdf,
    isDownloadingPdf,
    handleGoBackToSelect,
    userProfile,
    syllabusList,
  };
}
