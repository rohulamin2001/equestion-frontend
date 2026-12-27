import { resolveImageUrl } from "@/lib/imageUtils";
import { getCreativeSubQuestions } from "@/utils/creativeQuestionUtils";
import { getStructuredGeneralData } from "@/utils/generalQuestionUtils";
import {
  AlertTriangle,
  ArrowUpDown,
  Info,
  Loader2,
  Monitor,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
} from "lucide-react";
import { Fragment, useState } from "react";
import InlineEditable from "../../../components/InlineEditable.jsx";
import RichTextRender from "../../../components/RichTextRender.jsx";
import { translateSubscriptionKey } from "../../../constants/subscriptions.js";
import {
  getCategoryMarkLabel,
  getChapterNames,
  parseBanglaNumber,
} from "../utils/questionUtils.js";

const DefaultLogo = () => (
  <svg
    className="w-full h-full text-slate-700"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
    <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
  </svg>
);

export default function QuestionPaperPreview({
  layoutSettings,
  activeFont,
  activeSet,
  userProfile,
  syllabusList,
  groupedQuestions,
  customGroupLabels,
  setCustomGroupLabels,
  customGroupMarks,
  setCustomGroupMarks,
  customSubMarks,
  setCustomSubMarks,
  handleSaveSetField,
  handleSaveSubjectCodeDigit,
  handleSaveQuestionEdit,
  handleSwapQuestion,
  handleSwapOrPair,
  handleReorderOrOptions,
  swappingQuestionId,
  generationSummary,
  handleEditorActivate,
  handleEditorDeactivate,
  handleGoBackToSelect,
  updateSettingField,
  onOpenMobileSettings,
}) {
  const baseFontSize = layoutSettings.fontSize || 14;
  const [customSerials, setCustomSerials] = useState({});
  const [customOptionLabels, setCustomOptionLabels] = useState({});
  const [customSubLabels, setCustomSubLabels] = useState({});
  const [dismissedShortfall, setDismissedShortfall] = useState(false);

  const handleTriggerInlineEdit = (questionId) => {
    const bodyEl = document.querySelector(`[data-q-body="${questionId}"]`);
    if (!bodyEl) return;
    const editableTarget = bodyEl.querySelector('[title="এডিট করতে ক্লিক করুন"]');
    if (editableTarget) {
      editableTarget.click();
    }
  };

  return (
    <div className="flex-1 lg:col-span-8 flex flex-col items-center">
      {generationSummary?.hasShortfall && !dismissedShortfall && (
        <div className="w-full max-w-[850px] mb-3 px-4 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between gap-3 print:hidden font-bengali">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-4 shrink-0 text-amber-600" />
            <span>
              নির্বাচিত অধ্যায়গুলোতে পর্যাপ্ত অনুমোদিত প্রশ্ন না থাকায়{" "}
              <strong>{generationSummary.totalAchievedMarks}</strong> নম্বরের (চাহিদা:{" "}
              {generationSummary.totalRequestedMarks}) প্রশ্ন স্বয়ংক্রিয়ভাবে যুক্ত হয়েছে। চাইলে
              “আরও প্রশ্ন যুক্ত করুন” থেকে বাকি প্রশ্ন যোগ করতে পারেন।
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedShortfall(true)}
            className="text-amber-700 hover:text-amber-900 font-semibold shrink-0 cursor-pointer"
          >
            বন্ধ করুন
          </button>
        </div>
      )}
      <div
        className="w-full max-w-[850px] mb-4 flex items-center justify-between p-1 rounded shrink-0 print:hidden"
        style={{
          background: "var(--q-tab-switcher-bg)",
          border: "1.5px solid var(--q-tab-switcher-border)",
        }}
      >
        <div className="flex items-center gap-2 pl-4">
          <div className="flex items-center gap-1.5 text-[var(--purple-800)] text-[13px] font-bengali">
            <Monitor className="size-4 text-[var(--purple-600)]" />
            <span>লাইভ প্রিভিউ</span>
          </div>
          <span className="hidden sm:inline-block text-[11px] text-[var(--purple-600)]/70 font-medium font-bengali">
            (টেক্সটে ক্লিক করে সরাসরি এডিট করুন)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenMobileSettings && (
            <button
              onClick={onOpenMobileSettings}
              className="lg:hidden px-3.5 py-2 text-white rounded text-[13px] transition flex items-center gap-1.5 shadow cursor-pointer font-bengali select-none hover:opacity-95"
              style={{
                background: "var(--q-header-gradient)",
                boxShadow:
                  "0 4px 16px rgba(144,14,176,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
              }}
            >
              <Settings className="size-4" />
              সেটিংস
            </button>
          )}

          <button
            onClick={handleGoBackToSelect}
            className="px-4 py-2 text-white rounded text-[13px] transition flex items-center gap-1.5 shadow cursor-pointer font-bengali select-none hover:opacity-95"
            style={{
              background: "var(--q-header-gradient)",
              boxShadow:
                "0 4px 16px rgba(144,14,176,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
            }}
          >
            <Plus className="size-4" />
            আরও প্রশ্ন যুক্ত করুন
          </button>
        </div>
      </div>

      <div
        id="question-paper-printable"
        className={`question-paper-container w-full max-w-[850px] relative ${layoutSettings.fontFamily === "English" ? "is-english" : `font-family-${activeFont}`} bg-white text-black border border-slate-200/60 p-8 shadow-sm print:max-w-none print:w-full print:border-none print:shadow-none print:!p-0 select-none print:select-text`}
        style={{
          fontFamily:
            layoutSettings.fontFamily === "English"
              ? "Outfit, sans-serif"
              : `'${activeFont}', 'Purno', 'SutonnyMJ', 'SutonnyMJ-Regular', 'Kalpurush', 'SolaimanLipi', sans-serif`,
          fontSize: `${layoutSettings.fontSize}px`,
          paddingTop: `${layoutSettings.pagePaddingTop !== undefined ? layoutSettings.pagePaddingTop : 32}px`,
          paddingBottom: `${layoutSettings.pagePaddingBottom !== undefined ? layoutSettings.pagePaddingBottom : 32}px`,
          paddingLeft: `${layoutSettings.pagePaddingLeft !== undefined ? layoutSettings.pagePaddingLeft : 32}px`,
          paddingRight: `${layoutSettings.pagePaddingRight !== undefined ? layoutSettings.pagePaddingRight : 32}px`,
        }}
      >
        {/* Watermark Overlay */}
        {layoutSettings.branding?.watermark && (
          <div
            data-paper-watermark="true"
            className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-0 select-none"
            aria-hidden="true"
          >
            {layoutSettings.watermarkSettings?.type === "image" &&
            layoutSettings.watermarkSettings?.imageUrl ? (
              <img
                src={resolveImageUrl(layoutSettings.watermarkSettings.imageUrl)}
                alt="Watermark"
                className="max-w-none transition-all duration-200"
                style={{
                  width: `${layoutSettings.watermarkSettings?.imageWidth || 200}px`,
                  opacity:
                    (layoutSettings.watermarkSettings?.opacity ?? 15) / 100,
                  transform: `rotate(${layoutSettings.watermarkSettings?.rotation ?? -30}deg)`,
                }}
              />
            ) : (
              <div
                className="whitespace-nowrap font-bold tracking-wider text-center transition-all duration-200"
                style={{
                  fontSize: `${layoutSettings.watermarkSettings?.fontSize || 48}px`,
                  color: layoutSettings.watermarkSettings?.color || "#94a3b8",
                  opacity:
                    (layoutSettings.watermarkSettings?.opacity ?? 15) / 100,
                  transform: `rotate(${layoutSettings.watermarkSettings?.rotation ?? -30}deg)`,
                  fontFamily:
                    layoutSettings.fontFamily === "English"
                      ? "Outfit, sans-serif"
                      : `'${activeFont}', 'SolaimanLipi', sans-serif`,
                }}
              >
                {layoutSettings.watermarkSettings?.text ||
                  "গভর্নমেন্ট হাই স্কুল"}
              </div>
            )}
          </div>
        )}
        {layoutSettings.branding.header && (
          <div
            className="w-full flex items-center mb-6 overflow-hidden select-none print:select-text"
            style={{
              minHeight: `${layoutSettings.headerSettings?.height || 70}px`,
              background:
                layoutSettings.headerSettings?.bgColor || "var(--purple-600)",
              color: layoutSettings.headerSettings?.textColor || "#ffffff",
              borderRadius: `${layoutSettings.headerSettings?.borderRadius ?? 8}px`,
              alignItems: "center",
              justifyContent:
                layoutSettings.headerSettings?.align === "left"
                  ? "flex-start"
                  : layoutSettings.headerSettings?.align === "right"
                    ? "flex-end"
                    : "center",
              paddingLeft: "24px",
              paddingRight: "24px",
              paddingTop: "12px",
              paddingBottom: "12px",
            }}
          >
            <div
              style={{
                fontSize: `${layoutSettings.headerSettings?.fontSize || 22}px`,
                fontWeight: layoutSettings.headerSettings?.bold
                  ? "bold"
                  : "normal",
                fontStyle: layoutSettings.headerSettings?.italic
                  ? "italic"
                  : "normal",
                fontFamily:
                  layoutSettings.headerSettings?.fontFamily === "English"
                    ? "Outfit, sans-serif"
                    : `'${activeFont}', sans-serif`,
                whiteSpace: "pre-line",
                textAlign: layoutSettings.headerSettings?.align || "center",
                width: "100%",
              }}
            >
              {layoutSettings.headerSettings?.text || "বুস্টার সাজেশন প্যাক"}
            </div>
          </div>
        )}

        <div className="space-y-1 select-none">
          {/* Three-column Top Layout */}
          <div className="grid grid-cols-12 items-center gap-2 relative">
            {layoutSettings.branding.logo &&
              layoutSettings.logoSettings.positionType === "drag" && (
                <div
                  className="absolute print:absolute select-none pointer-events-none"
                  style={{
                    left: `${layoutSettings.logoSettings.x}%`,
                    top: `${layoutSettings.logoSettings.y}%`,
                    width: `${layoutSettings.logoSettings.size}px`,
                    height: `${layoutSettings.logoSettings.size}px`,
                    opacity: layoutSettings.logoSettings.opacity / 100,
                    transform: "translate(-50%, -50%)",
                    zIndex: 10,
                  }}
                >
                  {layoutSettings.logoSettings.logoUrl ? (
                    <img
                      src={resolveImageUrl(layoutSettings.logoSettings.logoUrl)}
                      className="w-full h-full object-contain"
                      alt="Logo"
                    />
                  ) : (
                    <DefaultLogo />
                  )}
                </div>
              )}
            {/* Left Column: Obtained Marks */}
            <div className="col-span-3 flex flex-col justify-start items-start">
              {layoutSettings.branding.logo &&
                layoutSettings.logoSettings.positionType === "simple" &&
                layoutSettings.logoSettings.position === "left" && (
                  <div
                    className="mb-1.5"
                    style={{
                      width: `${layoutSettings.logoSettings.size}px`,
                      height: `${layoutSettings.logoSettings.size}px`,
                      opacity: layoutSettings.logoSettings.opacity / 100,
                    }}
                  >
                    {layoutSettings.logoSettings.logoUrl ? (
                      <img
                        src={resolveImageUrl(
                          layoutSettings.logoSettings.logoUrl,
                        )}
                        className="w-full h-full object-contain"
                        alt="Logo"
                      />
                    ) : (
                      <DefaultLogo />
                    )}
                  </div>
                )}
              {layoutSettings.attachments.marksGrid ? (
                <div
                  className="flex items-stretch border border-black overflow-hidden h-7 select-none bg-white"
                  style={{
                    fontSize: "16px",
                    fontWeight: 400,
                    WebkitPrintColorAdjust: "exact",
                    printColorAdjust: "exact",
                  }}
                >
                  <div
                    className="bg-black text-white px-2 flex items-center justify-center h-full rounded-none"
                    style={{
                      WebkitPrintColorAdjust: "exact",
                      printColorAdjust: "exact",
                    }}
                  >
                    <InlineEditable
                      value={activeSet.obtainedMarksLabel || "প্রাপ্ত নম্বর"}
                      onSave={(val) =>
                        handleSaveSetField("obtainedMarksLabel", val)
                      }
                      onActivate={handleEditorActivate}
                      onDeactivate={handleEditorDeactivate}
                      className="!border-none !rounded-none !p-0 !m-0 bg-transparent text-white font-normal leading-none hover:!bg-transparent"
                      style={{ fontSize: "16px", fontWeight: 400 }}
                      placeholder="প্রাপ্ত নম্বর"
                      renderRichText={false}
                      inline={false}
                    />
                  </div>
                  <span className="w-10 bg-white flex items-center justify-center border-l border-black"></span>
                </div>
              ) : (
                <div className="w-1"></div>
              )}
            </div>

            {/* Center Column: School, Exam, Class, Subject, Chapters */}
            <div
              className="col-span-6 text-center space-y-0.5 flex flex-col items-center justify-center"
              style={{ lineHeight: "1.25" }}
            >
              {layoutSettings.branding.logo &&
                layoutSettings.logoSettings.positionType === "simple" &&
                layoutSettings.logoSettings.position === "center" && (
                  <div
                    className="mb-1.5"
                    style={{
                      width: `${layoutSettings.logoSettings.size}px`,
                      height: `${layoutSettings.logoSettings.size}px`,
                      opacity: layoutSettings.logoSettings.opacity / 100,
                    }}
                  >
                    {layoutSettings.logoSettings.logoUrl ? (
                      <img
                        src={resolveImageUrl(
                          layoutSettings.logoSettings.logoUrl,
                        )}
                        className="w-full h-full object-contain"
                        alt="Logo"
                      />
                    ) : (
                      <DefaultLogo />
                    )}
                  </div>
                )}
              {/* School Name */}
              <div className="block">
                <InlineEditable
                  value={
                    activeSet.institutionName ||
                    userProfile?.institutionName ||
                    "সোনার বাংলা হাই স্কুল"
                  }
                  onSave={(val) => handleSaveSetField("institutionName", val)}
                  onActivate={handleEditorActivate}
                  onDeactivate={handleEditorDeactivate}
                  className="text-black tracking-wide uppercase block text-center"
                  style={{ fontSize: "20px", fontWeight: 700 }}
                  placeholder="প্রতিষ্ঠানের নাম লিখুন"
                  renderRichText={false}
                  inline={false}
                />
              </div>

              {/* Exam Name */}
              {layoutSettings.metadata.programName && (
                <div className="block">
                  <InlineEditable
                    value={activeSet.examName || "টেস্ট পরীক্ষা"}
                    onSave={(val) => handleSaveSetField("examName", val)}
                    onActivate={handleEditorActivate}
                    onDeactivate={handleEditorDeactivate}
                    className="text-black tracking-wide block text-center"
                    style={{ fontSize: "18px", fontWeight: 700 }}
                    placeholder="পরীক্ষার নাম লিখুন"
                    renderRichText={false}
                    inline={false}
                  />
                </div>
              )}

              {/* Class Name */}
              {layoutSettings.metadata.className && (
                <div className="block">
                  <InlineEditable
                    value={
                      activeSet.className
                        ? translateSubscriptionKey(activeSet.className)
                        : "ষষ্ঠ শ্রেণি"
                    }
                    onSave={(val) => handleSaveSetField("className", val)}
                    onActivate={handleEditorActivate}
                    onDeactivate={handleEditorDeactivate}
                    className="text-black block text-center"
                    style={{ fontSize: "18px", fontWeight: 400 }}
                    placeholder="শ্রেণী লিখুন"
                    renderRichText={false}
                    inline={false}
                  />
                </div>
              )}

              {/* Subject Name */}
              {layoutSettings.metadata.subjectName && (
                <div className="block">
                  <InlineEditable
                    value={activeSet.subjectName || "বাংলা ১ম পত্র"}
                    onSave={(val) => handleSaveSetField("subjectName", val)}
                    onActivate={handleEditorActivate}
                    onDeactivate={handleEditorDeactivate}
                    className="text-black block text-center"
                    style={{ fontSize: "16px", fontWeight: 400 }}
                    placeholder="বিষয় লিখুন"
                    renderRichText={false}
                    inline={false}
                  />
                </div>
              )}

              {/* Chapters Info */}
              {layoutSettings.metadata.chapterName && (
                <div className="block">
                  <InlineEditable
                    value={
                      activeSet.chapters && activeSet.chapters.length > 0
                        ? getChapterNames(activeSet, syllabusList)
                        : "গদ্য ১ - সততার পুরস্কার"
                    }
                    onSave={(val) =>
                      handleSaveSetField(
                        "chapters",
                        val
                          .split(",")
                          .map((c) => c.trim())
                          .filter(Boolean),
                      )
                    }
                    onActivate={handleEditorActivate}
                    onDeactivate={handleEditorDeactivate}
                    className="text-black font-normal block text-center"
                    style={{ fontSize: "16px" }}
                    placeholder="অধ্যায় নম্বর"
                    renderRichText={false}
                    inline={false}
                  />
                </div>
              )}
            </div>

            {/* Right Column: Set Code and Subject Code Stacked */}
            <div className="col-span-3 flex flex-col items-end gap-1.5">
              {layoutSettings.branding.logo &&
                layoutSettings.logoSettings.positionType === "simple" &&
                layoutSettings.logoSettings.position === "right" && (
                  <div
                    className="mb-1.5"
                    style={{
                      width: `${layoutSettings.logoSettings.size}px`,
                      height: `${layoutSettings.logoSettings.size}px`,
                      opacity: layoutSettings.logoSettings.opacity / 100,
                    }}
                  >
                    {layoutSettings.logoSettings.logoUrl ? (
                      <img
                        src={resolveImageUrl(
                          layoutSettings.logoSettings.logoUrl,
                        )}
                        className="w-full h-full object-contain"
                        alt="Logo"
                      />
                    ) : (
                      <DefaultLogo />
                    )}
                  </div>
                )}
              {/* Set Code */}
              {layoutSettings.metadata.setCode ? (
                <div
                  className="flex items-center gap-1.5 font-normal text-black"
                  style={{ fontSize: "16px", fontWeight: 400 }}
                >
                  <span>সেট কোড:</span>
                  <div className="w-6 h-6 flex items-center justify-center border-2 border-black bg-white rounded-none box-border">
                    <InlineEditable
                      value={activeSet.setCode || "ক"}
                      onSave={(val) => handleSaveSetField("setCode", val)}
                      onActivate={handleEditorActivate}
                      onDeactivate={handleEditorDeactivate}
                      renderRichText={false}
                      className="w-full h-full flex items-center justify-center text-base font-bold text-center !p-0 !m-0 !border-none !rounded-none bg-transparent select-text"
                      style={{ fontSize: "16px", fontWeight: 700 }}
                      placeholder="ক"
                      inline={false}
                      singleLine={true}
                    />
                  </div>
                </div>
              ) : (
                <div className="h-5"></div>
              )}

              {/* Subject Code */}
              {layoutSettings.attachments.subjectCode ? (
                <div
                  className="flex items-center gap-1.5 font-normal text-black"
                  style={{ fontSize: "16px", fontWeight: 400 }}
                >
                  <span>বিষয় কোড :</span>
                  <div className="flex gap-0 font-sans font-normal">
                    {[0, 1, 2].map((i) => {
                      const codeVal = String(activeSet.subjectCode || "১০১");
                      const digit = codeVal[i] || "";
                      const borderClass =
                        i === 0
                          ? "border-2 border-black"
                          : "border-2 border-l-0 border-black";
                      return (
                        <div
                          key={i}
                          className={`w-6 h-6 flex items-center justify-center bg-white rounded-none box-border ${borderClass}`}
                        >
                          <InlineEditable
                            value={digit}
                            onSave={(val) => handleSaveSubjectCodeDigit(i, val)}
                            onActivate={handleEditorActivate}
                            onDeactivate={handleEditorDeactivate}
                            renderRichText={false}
                            className="w-full h-full flex items-center justify-center text-base font-bold text-center !p-0 !m-0 !border-none !rounded-none bg-transparent select-text"
                            style={{ fontSize: "16px", fontWeight: 700 }}
                            placeholder=""
                            inline={false}
                            singleLine={true}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="h-5"></div>
              )}
            </div>
          </div>

          {/* Time and Marks Row */}
          <div
            className="flex justify-between items-center text-black font-normal mt-2"
            style={{ fontSize: "16px", fontWeight: 400 }}
          >
            <div className="flex items-center gap-1">
              <InlineEditable
                value={
                  layoutSettings.examTime
                    ? layoutSettings.examTime.startsWith("সময়")
                      ? layoutSettings.examTime
                      : `সময়— ${layoutSettings.examTime}`
                    : "সময়— ১ ঘণ্টা ৫০ মিনিট"
                }
                onSave={(val) => updateSettingField(null, "examTime", val)}
                onActivate={handleEditorActivate}
                onDeactivate={handleEditorDeactivate}
                renderRichText={false}
                className="font-normal"
                style={{ fontSize: "16px", fontWeight: 400 }}
                placeholder="সময়— ১ ঘণ্টা ৫০ মিনিট"
              />
            </div>
            <div className="flex items-center gap-1">
              <InlineEditable
                value={
                  layoutSettings.totalMarksLabel !== undefined
                    ? layoutSettings.totalMarksLabel
                    : `পূর্ণমান— ${
                        activeSet.totalMarks
                          ? Number(activeSet.totalMarks).toLocaleString("bn-BD")
                          : "৭৯"
                      }`
                }
                onSave={(val) => {
                  updateSettingField(null, "totalMarksLabel", val);
                  handleSaveSetField("totalMarks", parseBanglaNumber(val));
                }}
                onActivate={handleEditorActivate}
                onDeactivate={handleEditorDeactivate}
                renderRichText={false}
                className="font-normal"
                style={{ fontSize: "16px", fontWeight: 400 }}
                placeholder="পূর্ণমান— ১০০"
              />
            </div>
          </div>

          {/* Student Info Row */}
          {layoutSettings.attachments.studentInfo && (
            <div
              className="flex justify-between items-baseline text-xs font-normal pb-2 text-black"
              style={{ fontSize: "16px", fontWeight: 400, margin: "0" }}
            >
              <div className="flex-1 max-w-[55%] flex items-baseline gap-0">
                <InlineEditable
                  value={activeSet.studentNameLabel || "শিক্ষার্থীর নাম:"}
                  onSave={(val) => handleSaveSetField("studentNameLabel", val)}
                  onActivate={handleEditorActivate}
                  onDeactivate={handleEditorDeactivate}
                  renderRichText={false}
                  className="shrink-0 font-normal !border-none !bg-transparent !shadow-none !px-0 !mx-0 h-5 leading-5"
                  style={{ fontSize: "16px", fontWeight: 400 }}
                  placeholder="শিক্ষার্থীর নাম:"
                  inline={false}
                />
                <div className="flex-grow border-b border-dotted border-black pb-0 min-w-[120px]">
                  <InlineEditable
                    value={activeSet.studentNameValue || ""}
                    onSave={(val) =>
                      handleSaveSetField("studentNameValue", val)
                    }
                    onActivate={handleEditorActivate}
                    onDeactivate={handleEditorDeactivate}
                    renderRichText={false}
                    className="font-normal w-full block !border-none !bg-transparent !shadow-none !px-0 !mx-0 h-5 leading-5"
                    style={{ fontSize: "16px", fontWeight: 400 }}
                    placeholder=""
                    inline={false}
                  />
                </div>
              </div>
              <div className="w-[22%] flex items-baseline justify-center gap-0">
                <InlineEditable
                  value={activeSet.sectionLabel || "শাখা:"}
                  onSave={(val) => handleSaveSetField("sectionLabel", val)}
                  onActivate={handleEditorActivate}
                  onDeactivate={handleEditorDeactivate}
                  renderRichText={false}
                  className="shrink-0 font-normal !border-none !bg-transparent !shadow-none !px-0 !mx-0 h-5 leading-5"
                  style={{ fontSize: "16px", fontWeight: 400 }}
                  placeholder="শাখা:"
                  inline={false}
                />
                <div className="flex-grow max-w-[120px] border-b border-dotted border-black pb-0">
                  <InlineEditable
                    value={activeSet.sectionValue || ""}
                    onSave={(val) => handleSaveSetField("sectionValue", val)}
                    onActivate={handleEditorActivate}
                    onDeactivate={handleEditorDeactivate}
                    renderRichText={false}
                    className="font-normal w-full block !border-none !bg-transparent !shadow-none !px-0 !mx-0 h-5 leading-5"
                    style={{ fontSize: "16px", fontWeight: 400 }}
                    placeholder=""
                    inline={false}
                  />
                </div>
              </div>
              <div className="w-[20%] flex items-baseline justify-end gap-0">
                <InlineEditable
                  value={activeSet.rollLabel || "রোল:"}
                  onSave={(val) => handleSaveSetField("rollLabel", val)}
                  onActivate={handleEditorActivate}
                  onDeactivate={handleEditorDeactivate}
                  renderRichText={false}
                  className="shrink-0 font-normal !border-none !bg-transparent !shadow-none !px-0 !mx-0 h-5 leading-5"
                  style={{ fontSize: "16px", fontWeight: 400 }}
                  placeholder="রোল:"
                  inline={false}
                />
                <div className="w-[60%] border-b border-dotted border-black pb-0">
                  <InlineEditable
                    value={activeSet.rollValue || ""}
                    onSave={(val) => handleSaveSetField("rollValue", val)}
                    onActivate={handleEditorActivate}
                    onDeactivate={handleEditorDeactivate}
                    renderRichText={false}
                    className="font-normal w-full block !border-none !bg-transparent !shadow-none !px-0 !mx-0 h-5 leading-5"
                    style={{ fontSize: "16px", fontWeight: 400 }}
                    placeholder=""
                    inline={false}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Separator Line */}
          <hr className="border-t border-slate-300" style={{ margin: 0 }} />

          {/* Instructions Row */}
          {layoutSettings.metadata.instructions && (
            <div className="text-center select-none">
              <InlineEditable
                value={
                  activeSet.instructionsText ||
                  "প্রশ্নপত্রে কোনো প্রকার দাগ/চিহ্ন দেয়া যাবে না।"
                }
                onSave={(val) => handleSaveSetField("instructionsText", val)}
                onActivate={handleEditorActivate}
                onDeactivate={handleEditorDeactivate}
                renderRichText={false}
                className="font-bold text-center block"
                style={{ fontSize: "14px", fontWeight: 700 }}
                placeholder="নির্দেশনা"
                inline={false}
              />
            </div>
          )}
        </div>

        {/* Questions List Render (Grouped by Category) */}
        {groupedQuestions && groupedQuestions.length > 0 ? (
          <div
            className="relative"
            style={{ lineHeight: layoutSettings.lineHeight ?? 1.5 }}
          >
            <div
              className="block question-paper-columns"
              style={{
                columnCount: layoutSettings.columns,
                columnGap: `${layoutSettings.columnGap || 15}px`,
                columnRule: "none",
                "--print-column-rule":
                  layoutSettings.columns > 1 && layoutSettings.columnDivider
                    ? `${layoutSettings.columnDividerWidth ?? 0.25}px solid ${layoutSettings.columnDividerColor || "#cbd5e1"}`
                    : "none",
              }}
            >
              {groupedQuestions.map((group) => {
                const isOrGroup =
                  group.type === "orGroup" || group.type === "orPair";
                const gKey = group.key || group.category;
                const orItems =
                  isOrGroup && Array.isArray(group.items)
                    ? group.items
                    : isOrGroup
                      ? [
                          {
                            optionIndex: 0,
                            optionLabel: "ক",
                            showOrDivider: false,
                            question: group.primaryQuestion,
                          },
                          {
                            optionIndex: 1,
                            optionLabel: "খ",
                            showOrDivider: true,
                            question: group.orQuestion,
                          },
                        ].filter((it) => Boolean(it.question))
                      : [];
                const orOrderedIds = orItems.map((it) => it.question._id);
                const renderQuestions = isOrGroup
                  ? [
                      ...orItems.map((it) => ({
                        ...it.question,
                        _orLabel: `(${it.optionLabel})`,
                        _orOptIdx: it.optionIndex,
                        _showOrDivider: it.showOrDivider,
                      })),
                      ...(group.extraQuestions || []).map((eq) => ({
                        ...eq,
                        _orLabel: "•",
                        _orOptIdx: -1,
                        _showOrDivider: false,
                      })),
                    ]
                  : group.questions;

                return (
                <div key={gKey} className=" break-inside-auto">
                  {/* Section Header */}
                  <div
                    className="flex justify-between items-baseline font-bold text-black  print:pt-0 font-bengali select-text print:select-text"
                    style={{ fontSize: `${baseFontSize}px` }}
                  >
                    <span className="inline-flex items-center gap-2 flex-wrap">
                      <InlineEditable
                        value={
                          customGroupLabels[gKey] !== undefined
                            ? customGroupLabels[gKey]
                            : group.label === "সৃজনশীল প্রশ্ন"
                              ? "সৃজনশীল অংশ:"
                              : group.label === "বহু নির্বাচনী প্রশ্ন"
                                ? "বহুনির্বাচনি অংশ:"
                                : group.label === "সংক্ষিপ্ত উত্তর প্রশ্ন"
                                  ? "সংক্ষিপ্ত প্রশ্ন গুলোর উত্তর লিখ:"
                                  : group.label
                        }
                        onSave={(val) => {
                          setCustomGroupLabels((prev) => ({
                            ...prev,
                            [gKey]: val,
                          }));
                        }}
                        onActivate={handleEditorActivate}
                        onDeactivate={handleEditorDeactivate}
                        renderRichText={false}
                        className="font-bold text-black"
                        style={{ fontSize: `${baseFontSize}px` }}
                        inline={true}
                        placeholder="শিরোনাম"
                      />
                      {isOrGroup && orItems.length === 2 && handleSwapOrPair && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSwapOrPair(
                              group.slotIndex,
                              orItems[0].question._id,
                              orItems[1].question._id,
                            );
                          }}
                          title="(ক) এবং (খ) অদল-বদল করুন"
                          className="print:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-normal cursor-pointer transition"
                        >
                          <ArrowUpDown className="size-3" />
                          <span>ক ↔ খ</span>
                        </button>
                      )}
                      {isOrGroup && orItems.length > 2 && handleReorderOrOptions && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorderOrOptions(
                              group.slotIndex,
                              orOrderedIds,
                              0,
                              orOrderedIds.length - 1,
                            );
                          }}
                          title="অথবা প্রশ্নগুলোর ক্রম ঘোরান"
                          className="print:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-normal cursor-pointer transition"
                        >
                          <ArrowUpDown className="size-3" />
                          <span>ক্রম ঘোরান</span>
                        </button>
                      )}
                    </span>
                    {(() => {
                      const markLabel = isOrGroup
                        ? getCategoryMarkLabel(group.primaryCategory, 1, [
                            group.primaryQuestion,
                          ])
                        : getCategoryMarkLabel(
                            group.category,
                            group.questions.length,
                            group.questions,
                          );
                      if (!markLabel) return null;
                      return (
                        <span>
                          <InlineEditable
                            value={
                              customGroupMarks[gKey] !== undefined
                                ? customGroupMarks[gKey]
                                : markLabel
                            }
                            onSave={(val) => {
                              setCustomGroupMarks((prev) => ({
                                ...prev,
                                [gKey]: val,
                              }));
                            }}
                            onActivate={handleEditorActivate}
                            onDeactivate={handleEditorDeactivate}
                            renderRichText={false}
                            className="font-normal text-black font-sans print:font-sans"
                            style={{ fontSize: `${baseFontSize}px` }}
                            inline={true}
                            placeholder="মান বণ্টন"
                          />
                        </span>
                      );
                    })()}
                  </div>

                  <div className="block">
                    {renderQuestions.map((q, qIndex) => {
                      const serialNum = (() => {
                        const num = q.serialNumber || 1;
                        const padded = num < 10 ? `0${num}` : String(num);
                        const banglaDigits = [
                          "০",
                          "১",
                          "২",
                          "৩",
                          "৪",
                          "৫",
                          "৬",
                          "৭",
                          "৮",
                          "৯",
                        ];
                        return padded
                          .split("")
                          .map((char) =>
                            char >= "0" && char <= "9"
                              ? banglaDigits[Number(char)]
                              : char,
                          )
                          .join("");
                      })();

                      const isFirstInGroup =
                        q.passageGroupId &&
                        (qIndex === 0 ||
                          renderQuestions[qIndex - 1].passageGroupId !==
                            q.passageGroupId);
                      let groupHeader = null;
                      if (isFirstInGroup) {
                        const groupQs = renderQuestions.filter(
                          (x) => x.passageGroupId === q.passageGroupId,
                        );
                        if (groupQs.length > 1) {
                          const firstNum = groupQs[0].serialNumber || 1;
                          const lastNum =
                            groupQs[groupQs.length - 1].serialNumber || 1;
                          const toBangla = (n) =>
                            String(n)
                              .split("")
                              .map((c) =>
                                c >= "0" && c <= "9"
                                  ? [
                                      "০",
                                      "১",
                                      "২",
                                      "৩",
                                      "৪",
                                      "৫",
                                      "৬",
                                      "৭",
                                      "৮",
                                      "৯",
                                    ][Number(c)]
                                  : c,
                              )
                              .join("");
                          const firstBangla = toBangla(firstNum);
                          const lastBangla = toBangla(lastNum);
                          let headerText = `নিচের উদ্দীপকটি পড়ে ${firstBangla} ও ${lastBangla} নম্বর প্রশ্নের উত্তর দাও:`;
                          if (groupQs.length > 2) {
                            headerText = `নিচের উদ্দীপকটি পড়ে ${firstBangla} থেকে ${lastBangla} নম্বর প্রশ্নের উত্তর দাও:`;
                          }
                          groupHeader = (
                            <div
                              className="mb-3 mt-1"
                              style={{
                                breakInside: "avoid",
                                pageBreakInside: "avoid",
                              }}
                            >
                              <div
                                className="font-bold text-black font-sans mb-1"
                                style={{ fontSize: `${baseFontSize}px` }}
                              >
                                {headerText}
                              </div>
                              <div
                                className="text-black text-justify leading-relaxed"
                                style={{ fontSize: `${baseFontSize}px` }}
                              >
                                <RichTextRender
                                  content={
                                    q.passageStem ||
                                    (q.mcqData && q.mcqData.stem)
                                  }
                                />
                              </div>
                            </div>
                          );
                        } else if (
                          q.passageStem ||
                          (q.mcqData && q.mcqData.stem)
                        ) {
                          groupHeader = (
                            <div
                              className="mb-3 mt-1"
                              style={{
                                breakInside: "avoid",
                                pageBreakInside: "avoid",
                              }}
                            >
                              <div
                                className="text-black text-justify leading-relaxed"
                                style={{ fontSize: `${baseFontSize}px` }}
                              >
                                <RichTextRender
                                  content={
                                    q.passageStem ||
                                    (q.mcqData && q.mcqData.stem)
                                  }
                                />
                              </div>
                            </div>
                          );
                        }
                      } else if (
                        !q.passageGroupId &&
                        q.mcqData?.mcqType === "Contextual" &&
                        q.mcqData?.stem
                      ) {
                        groupHeader = (
                          <div
                            className="mb-3 mt-1"
                            style={{
                              breakInside: "avoid",
                              pageBreakInside: "avoid",
                            }}
                          >
                            <div
                              className="text-black text-justify leading-relaxed"
                              style={{ fontSize: `${baseFontSize}px` }}
                            >
                              <RichTextRender content={q.mcqData.stem} />
                            </div>
                          </div>
                        );
                      }

                      const isSwappingThis = swappingQuestionId === q._id;

                      return (
                        <div
                          key={q._id}
                          className="group/qitem relative transition rounded-md hover:bg-purple-50/35 px-1.5 -mx-1.5 print:border-none print:hover:border-none print:hover:bg-transparent print:p-0 print:m-0"
                          style={{
                            marginBottom: `${layoutSettings.lineSpacing}px`,
                            breakInside: "avoid",
                            pageBreakInside: "avoid",
                          }}
                        >
                          {/* Per-question Swap & Edit floating actions (screen only) */}
                          <div className="absolute right-1 top-0.5 z-20 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover/qitem:opacity-100 sm:focus-within:opacity-100 transition-opacity print:hidden font-bengali">
                            {handleSwapQuestion && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSwapQuestion(q._id);
                                }}
                                disabled={Boolean(swappingQuestionId)}
                                title="এই প্রশ্নটি বদলে অন্য প্রশ্ন নিন"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/95 hover:bg-purple-50 text-purple-700 border border-purple-200 shadow-xs text-[11px] font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition"
                              >
                                {isSwappingThis ? (
                                  <Loader2 className="size-3 animate-spin" />
                                ) : (
                                  <RefreshCw className="size-3" />
                                )}
                                <span>বদলান</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTriggerInlineEdit(q._id);
                              }}
                              title="প্রশ্ন এডিট করুন"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/95 hover:bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs text-[11px] font-medium cursor-pointer transition"
                            >
                              <Pencil className="size-3" />
                              <span>এডিট</span>
                            </button>
                          </div>

                          {groupHeader}
                          <div className="flex items-start gap-2 text-inherit text-black">
                            {isOrGroup && q._showOrDivider && (
                              <span className="font-normal text-black shrink-0">
                                অথবা,
                              </span>
                            )}
                            <InlineEditable
                              value={
                                customSerials[q._id] !== undefined
                                  ? customSerials[q._id]
                                  : isOrGroup && q._orLabel
                                    ? q._orLabel
                                    : `${serialNum}.`
                              }
                              onSave={(val) =>
                                setCustomSerials((prev) => ({
                                  ...prev,
                                  [q._id]: val,
                                }))
                              }
                              onActivate={handleEditorActivate}
                              onDeactivate={handleEditorDeactivate}
                              renderRichText={false}
                              className="font-normal text-black shrink-0"
                              inline={true}
                              placeholder="সিরিয়াল"
                            />
                            <div
                              className="flex-1 space-y-1"
                              data-q-body={q._id}
                            >
                              {/* MCQ format */}
                              {q.category === "MCQ" && q.mcqData && (
                                <div className="space-y-1">
                                  <div className="font-normal">
                                    <InlineEditable
                                      value={q.mcqData.questionText}
                                      onSave={(val) =>
                                        handleSaveQuestionEdit(q, {
                                          mcqData: {
                                            ...q.mcqData,
                                            questionText: val,
                                          },
                                        })
                                      }
                                      onActivate={handleEditorActivate}
                                      onDeactivate={handleEditorDeactivate}
                                    />
                                  </div>
                                  {Array.isArray(q.mcqData.statements) &&
                                    q.mcqData.statements.some((st) =>
                                      Boolean(String(st || "").trim()),
                                    ) && (
                                      <div className="space-y-0.5 text-black text-inherit">
                                        {q.mcqData.statements.map(
                                          (st, sIdx) => {
                                            if (!String(st || "").trim())
                                              return null;
                                            const roman =
                                              [
                                                "i.",
                                                "ii.",
                                                "iii.",
                                                "iv.",
                                                "v.",
                                              ][sIdx] || `${sIdx + 1}.`;
                                            return (
                                              <div
                                                key={sIdx}
                                                className="flex items-start gap-2 font-normal"
                                              >
                                                <span className="shrink-0 min-w-[1.25em] font-normal">
                                                  {roman}
                                                </span>
                                                <div className="flex-1 min-w-0">
                                                  <InlineEditable
                                                    value={st}
                                                    inline={false}
                                                    onSave={(val) => {
                                                      const nextStatements = [
                                                        ...q.mcqData.statements,
                                                      ];
                                                      nextStatements[sIdx] =
                                                        val;
                                                      handleSaveQuestionEdit(
                                                        q,
                                                        {
                                                          mcqData: {
                                                            ...q.mcqData,
                                                            statements:
                                                              nextStatements,
                                                          },
                                                        },
                                                      );
                                                    }}
                                                    onActivate={
                                                      handleEditorActivate
                                                    }
                                                    onDeactivate={
                                                      handleEditorDeactivate
                                                    }
                                                  />
                                                </div>
                                              </div>
                                            );
                                          },
                                        )}
                                        {!String(
                                          q.mcqData.questionText || "",
                                        ).includes("নিচের কোনটি সঠিক") && (
                                          <div className="font-normal text-black pt-0.5">
                                            নিচের কোনটি সঠিক?
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  {q.mcqData.options && (
                                    <div className="grid grid-cols-2 text-black text-inherit !mt-0.5">
                                      {q.mcqData.options.map((opt, oIdx) => {
                                        const prefix = ["ক", "খ", "গ", "ঘ"][
                                          oIdx
                                        ];
                                        return (
                                          <div
                                            key={oIdx}
                                            className="flex items-start gap-2"
                                          >
                                            {layoutSettings.optionStyle ===
                                              "◯" ||
                                            layoutSettings.optionStyle ===
                                              "●" ? (
                                              <span
                                                className="inline-flex items-center justify-center w-[1.25em] h-[1.25em] min-w-[1.25em] px-0.5 rounded-full border border-black text-black font-normal leading-none shrink-0 select-none"
                                                style={{
                                                  marginTop: `calc((${layoutSettings.lineHeight ?? 1.5}em - 1.25em) / 2)`,
                                                }}
                                              >
                                                <InlineEditable
                                                  value={
                                                    customOptionLabels[
                                                      `${q._id}-${oIdx}`
                                                    ] !== undefined
                                                      ? customOptionLabels[
                                                          `${q._id}-${oIdx}`
                                                        ]
                                                      : prefix
                                                  }
                                                  onSave={(val) =>
                                                    setCustomOptionLabels(
                                                      (prev) => ({
                                                        ...prev,
                                                        [`${q._id}-${oIdx}`]:
                                                          val,
                                                      }),
                                                    )
                                                  }
                                                  onActivate={
                                                    handleEditorActivate
                                                  }
                                                  onDeactivate={
                                                    handleEditorDeactivate
                                                  }
                                                  renderRichText={false}
                                                  className="font-normal text-black text-center shrink-0"
                                                  inline={true}
                                                  placeholder="অপশন"
                                                />
                                              </span>
                                            ) : (
                                              <InlineEditable
                                                value={
                                                  customOptionLabels[
                                                    `${q._id}-${oIdx}`
                                                  ] !== undefined
                                                    ? customOptionLabels[
                                                        `${q._id}-${oIdx}`
                                                      ]
                                                    : layoutSettings.optionStyle ===
                                                        "()"
                                                      ? `(\u200A${prefix}\u200A)`
                                                      : layoutSettings.optionStyle ===
                                                          "."
                                                        ? `${prefix}.`
                                                        : layoutSettings.optionStyle ===
                                                            ")"
                                                          ? `${prefix}\u200A)`
                                                          : `${prefix}${layoutSettings.optionStyle}`
                                                }
                                                onSave={(val) =>
                                                  setCustomOptionLabels(
                                                    (prev) => ({
                                                      ...prev,
                                                      [`${q._id}-${oIdx}`]: val,
                                                    }),
                                                  )
                                                }
                                                onActivate={
                                                  handleEditorActivate
                                                }
                                                onDeactivate={
                                                  handleEditorDeactivate
                                                }
                                                renderRichText={false}
                                                className="font-normal text-black shrink-0"
                                                inline={true}
                                                placeholder="অপশন"
                                              />
                                            )}
                                            <div className="flex-1">
                                              <InlineEditable
                                                value={opt}
                                                inline={false}
                                                onSave={(val) => {
                                                  const newOpts = [
                                                    ...q.mcqData.options,
                                                  ];
                                                  newOpts[oIdx] = val;
                                                  handleSaveQuestionEdit(q, {
                                                    mcqData: {
                                                      ...q.mcqData,
                                                      options: newOpts,
                                                    },
                                                  });
                                                }}
                                                onActivate={
                                                  handleEditorActivate
                                                }
                                                onDeactivate={
                                                  handleEditorDeactivate
                                                }
                                              />
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* CQ format */}
                              {q.category === "Creative" && q.creativeData && (
                                <div className="space-y-1">
                                  <div className="font-medium text-black">
                                    <InlineEditable
                                      value={q.creativeData.stem}
                                      inline={false}
                                      onSave={(val) =>
                                        handleSaveQuestionEdit(q, {
                                          creativeData: {
                                            ...q.creativeData,
                                            stem: val,
                                          },
                                        })
                                      }
                                      onActivate={handleEditorActivate}
                                      onDeactivate={handleEditorDeactivate}
                                    />
                                  </div>
                                  {q.creativeData.subQuestions && (
                                    <div className="space-y-0.5 text-black text-inherit">
                                      {getCreativeSubQuestions(
                                        q.creativeData,
                                      ).map((sq, sqIdx) => {
                                        const key = sq.key;
                                        const letter = sq.label;
                                        return (
                                          <div
                                            key={key}
                                            className="flex justify-between items-baseline gap-2"
                                          >
                                            <div className="flex items-start gap-1.5 flex-1">
                                              {layoutSettings.optionStyle ===
                                                "◯" ||
                                              layoutSettings.optionStyle ===
                                                "●" ? (
                                                <span
                                                  className="inline-flex items-center justify-center w-[1.25em] h-[1.25em] min-w-[1.25em] px-0.5 rounded-full border border-black text-black font-normal leading-none shrink-0 select-none"
                                                  style={{
                                                    marginTop: `calc((${layoutSettings.lineHeight ?? 1.5}em - 1.25em) / 2)`,
                                                  }}
                                                >
                                                  <InlineEditable
                                                    value={
                                                      customSubLabels[
                                                        `${q._id}-${sqIdx}`
                                                      ] !== undefined
                                                        ? customSubLabels[
                                                            `${q._id}-${sqIdx}`
                                                          ]
                                                        : letter
                                                    }
                                                    onSave={(val) =>
                                                      setCustomSubLabels(
                                                        (prev) => ({
                                                          ...prev,
                                                          [`${q._id}-${sqIdx}`]:
                                                            val,
                                                        }),
                                                      )
                                                    }
                                                    onActivate={
                                                      handleEditorActivate
                                                    }
                                                    onDeactivate={
                                                      handleEditorDeactivate
                                                    }
                                                    renderRichText={false}
                                                    className="font-normal text-black text-center shrink-0"
                                                    inline={true}
                                                    placeholder="অপশন"
                                                  />
                                                </span>
                                              ) : (
                                                <InlineEditable
                                                  value={
                                                    customSubLabels[
                                                      `${q._id}-${sqIdx}`
                                                    ] !== undefined
                                                      ? customSubLabels[
                                                          `${q._id}-${sqIdx}`
                                                        ]
                                                      : layoutSettings.optionStyle ===
                                                          "()"
                                                        ? `(\u200A${letter}\u200A)`
                                                        : layoutSettings.optionStyle ===
                                                            "."
                                                          ? `${letter}.`
                                                          : layoutSettings.optionStyle ===
                                                              ")"
                                                            ? `${letter}\u200A)`
                                                            : `${letter}${layoutSettings.optionStyle}`
                                                  }
                                                  onSave={(val) =>
                                                    setCustomSubLabels(
                                                      (prev) => ({
                                                        ...prev,
                                                        [`${q._id}-${sqIdx}`]:
                                                          val,
                                                      }),
                                                    )
                                                  }
                                                  onActivate={
                                                    handleEditorActivate
                                                  }
                                                  onDeactivate={
                                                    handleEditorDeactivate
                                                  }
                                                  renderRichText={false}
                                                  className="font-normal shrink-0"
                                                  inline={true}
                                                  placeholder="অপশন"
                                                />
                                              )}
                                              <div className="flex-1 text-inherit">
                                                <InlineEditable
                                                  value={sq.text}
                                                  inline={false}
                                                  onSave={(val) => {
                                                    handleSaveQuestionEdit(q, {
                                                      creativeData: {
                                                        ...q.creativeData,
                                                        subQuestions: {
                                                          ...q.creativeData
                                                            .subQuestions,
                                                          [key]: {
                                                            ...sq,
                                                            text: val,
                                                          },
                                                        },
                                                      },
                                                    });
                                                  }}
                                                  onActivate={
                                                    handleEditorActivate
                                                  }
                                                  onDeactivate={
                                                    handleEditorDeactivate
                                                  }
                                                />
                                              </div>
                                            </div>
                                            <span>
                                              <InlineEditable
                                                value={
                                                  customSubMarks[
                                                    `${q._id}-${sqIdx}`
                                                  ] !== undefined
                                                    ? customSubMarks[
                                                        `${q._id}-${sqIdx}`
                                                      ]
                                                    : ["১", "২", "৩", "৪"][
                                                        sqIdx
                                                      ]
                                                }
                                                onSave={(val) => {
                                                  setCustomSubMarks((prev) => ({
                                                    ...prev,
                                                    [`${q._id}-${sqIdx}`]: val,
                                                  }));
                                                }}
                                                onActivate={
                                                  handleEditorActivate
                                                }
                                                onDeactivate={
                                                  handleEditorDeactivate
                                                }
                                                renderRichText={false}
                                                className="text-black font-normal shrink-0 font-sans print:font-sans"
                                                style={{
                                                  fontSize: `${baseFontSize}px`,
                                                }}
                                                inline={true}
                                                placeholder="নম্বর"
                                              />
                                            </span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* General format */}
                              {q.category !== "MCQ" &&
                                q.category !== "Creative" &&
                                q.generalData &&
                                (() => {
                                  const parsed = getStructuredGeneralData(
                                    q.generalData,
                                  );
                                  const hasSubQuestions =
                                    Array.isArray(parsed.subQuestions) &&
                                    parsed.subQuestions.length > 0;

                                  return (
                                    <div className="space-y-1">
                                      {/* Instruction / Question text comes first */}
                                      {parsed.instruction && (
                                        <div className="font-normal">
                                          <InlineEditable
                                            value={parsed.instruction}
                                            inline={false}
                                            onSave={(val) =>
                                              handleSaveQuestionEdit(q, {
                                                generalData: {
                                                  ...q.generalData,
                                                  questionText: val,
                                                },
                                              })
                                            }
                                            onActivate={handleEditorActivate}
                                            onDeactivate={
                                              handleEditorDeactivate
                                            }
                                          />
                                        </div>
                                      )}

                                      {/* Stem / passage comes directly underneath instruction */}
                                      {parsed.stem && (
                                        <div className="text-black">
                                          <InlineEditable
                                            value={parsed.stem}
                                            inline={false}
                                            onSave={(val) =>
                                              handleSaveQuestionEdit(q, {
                                                generalData: {
                                                  ...q.generalData,
                                                  stem: val,
                                                },
                                              })
                                            }
                                            onActivate={handleEditorActivate}
                                            onDeactivate={
                                              handleEditorDeactivate
                                            }
                                          />
                                        </div>
                                      )}

                                      {/* Sub-questions formatted identical to Creative */}
                                      {hasSubQuestions && (
                                        <div className="space-y-0.5 text-black text-inherit">
                                          {parsed.subQuestions.map(
                                            (sq, sqIdx) => {
                                              const letter =
                                                sq.identifier?.replace(
                                                  /[.)]/,
                                                  "",
                                                ) ||
                                                [
                                                  "ক",
                                                  "খ",
                                                  "গ",
                                                  "ঘ",
                                                  "ঙ",
                                                  "চ",
                                                  "ছ",
                                                ][sqIdx];
                                              return (
                                                <div
                                                  key={sqIdx}
                                                  className="flex justify-between items-baseline gap-2"
                                                >
                                                  <div className="flex items-start gap-1.5 flex-1">
                                                    <span className="shrink-0 font-medium">
                                                      {sq.identifier ||
                                                        `${letter}.`}
                                                    </span>
                                                    <div className="flex-1 text-inherit">
                                                      <InlineEditable
                                                        value={sq.text}
                                                        inline={false}
                                                        onSave={(val) => {
                                                          const updatedSub = [
                                                            ...parsed.subQuestions,
                                                          ];
                                                          updatedSub[sqIdx] = {
                                                            ...sq,
                                                            text: val,
                                                          };
                                                          handleSaveQuestionEdit(
                                                            q,
                                                            {
                                                              generalData: {
                                                                ...q.generalData,
                                                                subQuestions:
                                                                  updatedSub,
                                                              },
                                                            },
                                                          );
                                                        }}
                                                        onActivate={
                                                          handleEditorActivate
                                                        }
                                                        onDeactivate={
                                                          handleEditorDeactivate
                                                        }
                                                      />
                                                    </div>
                                                  </div>
                                                  <span className="font-bold shrink-0">
                                                    {(
                                                      sq.marks || 2
                                                    ).toLocaleString("bn-BD")}
                                                  </span>
                                                </div>
                                              );
                                            },
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}
                            </div>
                          </div>
                          {/* CQ Answer Sheet Attachment (Outer Left Margin Alignment) */}
                          {layoutSettings.attachments.answerSheet &&
                            q.category === "Creative" &&
                            q.creativeData?.subQuestions && (
                              <div className="mt-2.5 pt-1.5 space-y-1.5 border-t border-dashed border-slate-300">
                                <div className="font-bold text-black text-xs sm:text-sm">
                                  উত্তরপত্র (
                                  {customSerials[q._id] || `${serialNum}নং`}{" "}
                                  প্রশ্ন)
                                </div>
                                <div className="space-y-1 text-black text-inherit">
                                  {getCreativeSubQuestions(q.creativeData).map(
                                    (sq) => {
                                      const key = sq.key;
                                      const letter = sq.label;
                                      const ansText =
                                        sq.answer || sq.suggestedAnswer || "";
                                      return (
                                      <div
                                        key={key}
                                        className="flex items-start gap-2"
                                      >
                                        <span className="bg-slate-800 text-white text-[11px] font-bold px-2 py-1 rounded-tl-[4px] rounded-br-[4px] rounded-tr-none rounded-bl-none leading-none shrink-0 mt-0.5 select-none font-sans min-w-[20px] text-center inline-flex items-center justify-center">
                                          {letter}
                                        </span>
                                        <div className="flex-1 text-inherit">
                                          <InlineEditable
                                            value={ansText}
                                            inline={false}
                                            placeholder={`${letter} এর উত্তর লিখুন...`}
                                            onSave={(val) => {
                                              handleSaveQuestionEdit(q, {
                                                creativeData: {
                                                  ...q.creativeData,
                                                  subQuestions: {
                                                    ...q.creativeData
                                                      .subQuestions,
                                                    [key]: {
                                                      ...sq,
                                                      answer: val,
                                                    },
                                                  },
                                                },
                                              });
                                            }}
                                            onActivate={handleEditorActivate}
                                            onDeactivate={
                                              handleEditorDeactivate
                                            }
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                          {/* General Answer Sheet Attachment (Outer Left Margin Alignment) */}
                          {layoutSettings.attachments.answerSheet &&
                            q.category !== "MCQ" &&
                            q.category !== "Creative" && (
                              <div className=" text-black font-normal flex items-start gap-2">
                                <span className="font-bold shrink-0 min-w-[20px]">
                                  উত্তর:
                                </span>
                                <div className="flex-1">
                                  <InlineEditable
                                    value={
                                      q.generalData?.suggestedAnswer ||
                                      q.generalData?.answer ||
                                      q.suggestedAnswer ||
                                      q.answer ||
                                      q.explanation ||
                                      ""
                                    }
                                    inline={false}
                                    placeholder="উত্তর লিখুন..."
                                    onSave={(val) =>
                                      handleSaveQuestionEdit(q, {
                                        generalData: {
                                          ...(q.generalData || {}),
                                          suggestedAnswer: val,
                                          answer: val,
                                        },
                                        suggestedAnswer: val,
                                        answer: val,
                                      })
                                    }
                                    onActivate={handleEditorActivate}
                                    onDeactivate={handleEditorDeactivate}
                                  />
                                </div>
                              </div>
                            )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                );
              })}
            </div>

            {/* Custom Height-Controlled Column Divider Lines */}
            {layoutSettings.columns > 1 &&
              layoutSettings.columnDivider &&
              Array.from({ length: layoutSettings.columns - 1 }).map(
                (_, idx) => {
                  const leftPercent =
                    ((idx + 1) / layoutSettings.columns) * 100;
                  return (
                    <div
                      key={idx}
                      className="pdf-keep-divider absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none"
                      style={{
                        left: `${leftPercent}%`,
                        height: `${layoutSettings.columnDividerHeight ?? 100}%`,
                        width: `${layoutSettings.columnDividerWidth ?? 0.25}px`,
                        backgroundColor:
                          layoutSettings.columnDividerColor || "#cbd5e1",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    />
                  );
                },
              )}
          </div>
        ) : (
          <div className="border border-dashed border-slate-200 bg-slate-50/20 p-8 rounded-2xl text-center py-12">
            <Info className="h-6 w-6 text-slate-350 mx-auto mb-1.5" />
            <p className="text-xs text-slate-400">
              এই প্রশ্নসেটে এখনো কোনো প্রশ্ন যুক্ত নেই।
            </p>
            <button
              onClick={handleGoBackToSelect}
              className="mx-auto mt-3 px-4 py-2 bg-[var(--purple-600)] hover:bg-[var(--purple-700)] text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow"
            >
              <Plus className="size-3.5" />
              প্রশ্ন নির্বাচন করুন
            </button>
          </div>
        )}

        {/* MCQ Answer Key Table (shown at bottom when Answer Sheet attachment is ON) */}
        {layoutSettings.attachments.answerSheet &&
          (() => {
            if (!Array.isArray(groupedQuestions) || groupedQuestions.length === 0) {
              return null;
            }
            const bnDigits = [
              "০",
              "১",
              "২",
              "৩",
              "৪",
              "৫",
              "৬",
              "৭",
              "৮",
              "৯",
            ];
            const toBnSerial = (num) =>
              String(num)
                .split("")
                .map((c) => (c >= "0" && c <= "9" ? bnDigits[Number(c)] : c))
                .join("");
            const optionLetters = ["ক", "খ", "গ", "ঘ"];
            const entries = [];

            groupedQuestions.forEach((group) => {
              const isOrGroup =
                group.type === "orGroup" || group.type === "orPair";
              const list = isOrGroup
                ? [
                    ...(Array.isArray(group.items)
                      ? group.items.map((it) => ({
                          q: it.question,
                          orLabel: it.optionLabel ? `(${it.optionLabel})` : "",
                        }))
                      : [
                          group.primaryQuestion && {
                            q: group.primaryQuestion,
                            orLabel: "(ক)",
                          },
                          group.orQuestion && {
                            q: group.orQuestion,
                            orLabel: "(খ)",
                          },
                        ].filter(Boolean)),
                    ...(group.extraQuestions || []).map((eq) => ({
                      q: eq,
                      orLabel: "",
                    })),
                  ]
                : (group.questions || []).map((q) => ({ q, orLabel: "" }));

              list.forEach(({ q, orLabel }) => {
                if (!q || q.category !== "MCQ" || !q.mcqData) return;
                const rawCustom = customSerials[q._id];
                const serialText =
                  rawCustom !== undefined && String(rawCustom).trim() !== ""
                    ? String(rawCustom).trim().replace(/\.$/, "")
                    : orLabel
                      ? `${toBnSerial(q.serialNumber || 1)} ${orLabel}`
                      : toBnSerial(q.serialNumber || entries.length + 1);
                const rawAns = q.mcqData.correctAnswer;
                const ansIdx = Number(rawAns);
                const hasValidIdx =
                  rawAns !== undefined &&
                  rawAns !== null &&
                  rawAns !== "" &&
                  Number.isInteger(ansIdx) &&
                  ansIdx >= 0 &&
                  ansIdx < optionLetters.length;
                entries.push({
                  id: q._id,
                  serialText,
                  answerLetter: hasValidIdx ? optionLetters[ansIdx] : "—",
                });
              });
            });

            if (entries.length === 0) return null;

            const pairsPerRow = layoutSettings?.paperSize === "A5" ? 6 : 10;
            const rowCount = Math.ceil(entries.length / pairsPerRow);
            const rows = Array.from({ length: rowCount }, (_, rIdx) =>
              Array.from(
                { length: pairsPerRow },
                (_, cIdx) => entries[rIdx * pairsPerRow + cIdx] || null,
              ),
            );
            const tableFontSize = Math.max(11, baseFontSize - 2);

            const cellBorderStyle = {
              border: "1px solid #000000",
              padding: "2px 1px",
              textAlign: "center",
              verticalAlign: "middle",
              color: "#000000",
              whiteSpace: "nowrap",
              lineHeight: 1.35,
            };

            return (
              <div
                className="w-full mt-6 pt-3 border-t border-dashed border-slate-400 text-black font-bengali"
                style={{
                  width: "100%",
                  breakInside: "avoid",
                  pageBreakInside: "avoid",
                }}
              >
                <div
                  className="w-full text-center font-bold text-black mb-2"
                  style={{ fontSize: `${baseFontSize}px`, fontWeight: 700 }}
                >
                  উত্তরমালা (বহুনির্বাচনি প্রশ্ন)
                </div>
                <table
                  className="w-full border-collapse text-center text-black"
                  style={{
                    width: "100%",
                    maxWidth: "100%",
                    borderCollapse: "collapse",
                    margin: 0,
                    fontSize: `${tableFontSize}px`,
                    tableLayout: "fixed",
                  }}
                >
                  <tbody>
                    {rows.map((row, rIdx) => (
                      <tr key={`row-${rIdx}`}>
                        {row.map((cell, cIdx) => (
                          <Fragment
                            key={cell ? cell.id : `empty-${rIdx}-${cIdx}`}
                          >
                            <td
                              style={{
                                ...cellBorderStyle,
                                fontWeight: 400,
                                backgroundColor: cell ? "#f8fafc" : "#ffffff",
                                WebkitPrintColorAdjust: "exact",
                                printColorAdjust: "exact",
                              }}
                            >
                              {cell ? cell.serialText : ""}
                            </td>
                            <td
                              style={{
                                ...cellBorderStyle,
                                fontWeight: 700,
                              }}
                            >
                              {cell ? cell.answerLetter : ""}
                            </td>
                          </Fragment>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}

        {/* Footer Banner */}
        {layoutSettings.branding.footer && (
          <div
            className="w-full flex items-center mt-8 overflow-hidden select-none print:select-text"
            style={{
              minHeight: `${layoutSettings.footerSettings?.height || 50}px`,
              background:
                layoutSettings.footerSettings?.bgColor || "var(--purple-600)",
              color: layoutSettings.footerSettings?.textColor || "#ffffff",
              borderRadius: `${layoutSettings.footerSettings?.borderRadius ?? 8}px`,
              alignItems: "center",
              justifyContent:
                layoutSettings.footerSettings?.align === "left"
                  ? "flex-start"
                  : layoutSettings.footerSettings?.align === "right"
                    ? "flex-end"
                    : "center",
              paddingLeft: "24px",
              paddingRight: "24px",
              paddingTop: "12px",
              paddingBottom: "12px",
            }}
          >
            <div
              style={{
                fontSize: `${layoutSettings.footerSettings?.fontSize || 16}px`,
                fontWeight: layoutSettings.footerSettings?.bold
                  ? "bold"
                  : "normal",
                fontStyle: layoutSettings.footerSettings?.italic
                  ? "italic"
                  : "normal",
                fontFamily:
                  layoutSettings.footerSettings?.fontFamily === "English"
                    ? "Outfit, sans-serif"
                    : `'${activeFont}', sans-serif`,
                whiteSpace: "pre-line",
                textAlign: layoutSettings.footerSettings?.align || "center",
                width: "100%",
              }}
            >
              {layoutSettings.footerSettings?.text ||
                "সকল প্রশ্নের উত্তর দেওয়া বাধ্যতামূলক | শুভকামনা রইল"}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
