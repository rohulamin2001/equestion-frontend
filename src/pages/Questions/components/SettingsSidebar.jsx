import {
  Award,
  ChevronDown,
  Download,
  Eye,
  EyeOff,
  FileText,
  LayoutGrid,
  Loader2,
  Lock,
  Printer,
  Settings,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu.jsx";
import PasswordStrength from "../../PdfProtect/components/PasswordStrength.jsx";
import {
  evaluatePasswordStrength,
  validatePasswordPair,
} from "../../PdfProtect/utils/validatePassword.js";
import { FONT_OPTIONS, PAPER_SIZES_META } from "../constants/paperSettings.js";

export default function SettingsSidebar({
  activeTab,
  setActiveTab,
  layoutSettings,
  updateSettingField,
  onOpenPageSetup,
  onOpenLogoSettings,
  onOpenHeaderSettings,
  onOpenFooterSettings,
  onOpenWatermarkSettings,
  handlePrint,
  handleDownloadPdf,
  isDownloadingPdf = false,
  activeFont,
  isMobileDrawer = false,
}) {
  const [protectWithPassword, setProtectWithPassword] = useState(false);
  const [pdfPassword, setPdfPassword] = useState("");
  const [pdfConfirmPassword, setPdfConfirmPassword] = useState("");
  const [showPdfPassword, setShowPdfPassword] = useState(false);
  const [showPdfConfirmPassword, setShowPdfConfirmPassword] = useState(false);

  const pdfPasswordStrength = useMemo(
    () => evaluatePasswordStrength(pdfPassword),
    [pdfPassword],
  );
  const pdfPasswordValidation = useMemo(() => {
    if (!protectWithPassword) return { valid: true, message: null };
    return validatePasswordPair(pdfPassword, pdfConfirmPassword);
  }, [protectWithPassword, pdfPassword, pdfConfirmPassword]);

  const handleDownloadAction = async () => {
    if (isDownloadingPdf) return;
    if (protectWithPassword) {
      if (!pdfPasswordValidation.valid) return;
      const ok = await handleDownloadPdf(pdfPassword);
      if (ok) {
        setPdfPassword("");
        setPdfConfirmPassword("");
      }
      return;
    }
    await handleDownloadPdf("");
  };

  return (
    <div
      className={
        isMobileDrawer
          ? "flex flex-col gap-4 w-full"
          : "hidden lg:flex w-full lg:w-[360px] lg:shrink-0 print:hidden lg:sticky lg:top-0 lg:h-[calc(100vh-48px)] lg:flex-col gap-4"
      }
    >
      {/* Tab Switcher */}
      <div
        className="flex p-1 rounded gap-1 shrink-0"
        style={{
          background: "var(--q-tab-switcher-bg)",
          border: "1.5px solid var(--q-tab-switcher-border)",
        }}
      >
        {[
          { id: "settings", label: "সেটিংস", icon: Settings },
          { id: "download", label: "ডাউনলোড", icon: Download },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-[13px]  transition-all duration-200 cursor-pointer select-none relative"
              style={{
                color: isActive ? "#fff" : "var(--q-tab-inactive-text)",
                background: "transparent",
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeSidebarTabIndicator"
                  className="absolute inset-0 rounded"
                  style={{
                    background: "var(--q-header-gradient)",
                    boxShadow:
                      "0 4px 16px rgba(144,14,176,0.30), inset 0 1px 0 rgba(255,255,255,0.2)",
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 30,
                  }}
                />
              )}
              <Icon className="size-4 relative z-10" />
              <span className="font-bengali relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div
        className={`flex-1 lg:overflow-y-auto min-h-0 custom-sidebar-scrollbar ${
          isMobileDrawer ? "" : "pr-1"
        }`}
      >
        <AnimatePresence mode="wait">
          {activeTab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className={`p-5 rounded divide-y divide-[var(--q-card-border)]/70 space-y-5 ${
                isMobileDrawer ? "pb-8" : "pb-40"
              }`}
              style={{
                background: "var(--q-panel-bg)",
                backdropFilter: "blur(24px) saturate(160%)",
                WebkitBackdropFilter: "blur(24px) saturate(160%)",
                border: "1px solid var(--q-panel-border)",
                boxShadow:
                  "0 8px 32px rgba(144,14,176,0.08), 0 2px 8px rgba(0,0,0,0.04)",
              }}
            >
              {/* Attachment settings card */}
              <div className="space-y-3.5">
                <h3
                  className="text-[15px] text-white uppercase tracking-wider flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-sans  relative overflow-hidden"
                  style={{
                    background: "var(--q-header-gradient)",
                    backdropFilter: "blur(20px) saturate(180%)",
                    WebkitBackdropFilter: "blur(20px) saturate(180%)",
                    boxShadow: "var(--q-section-shadow)",
                    border: "1px solid var(--q-section-border)",
                  }}
                >
                  <LayoutGrid className="size-4 text-white" />
                  <span>প্রশ্নে সংযুক্তি</span>
                </h3>
                <div className="space-y-2">
                  {[
                    { field: "answerSheet", label: "উত্তরপত্র সংযুক্তি" },
                    { field: "omr", label: "OMR সংযুক্তি" },
                    {
                      field: "important",
                      label: "গুরুত্বপূর্ণ প্রশ্ন চিহ্নিতকরণ",
                    },
                    {
                      field: "questionInfo",
                      label: "প্রশ্নের তথ্য প্রদর্শন",
                    },
                    { field: "studentInfo", label: "শিক্ষার্থীর তথ্য" },
                    { field: "marksGrid", label: "প্রাপ্ত নম্বর" },
                    { field: "subjectCode", label: "বিষয় কোড" },
                  ].map((opt) => (
                    <div
                      key={opt.field}
                      className="flex items-center justify-between px-3 py-2 rounded-xl transition"
                      style={{
                        background: "var(--q-card-bg)",
                        border: "1px solid var(--q-card-border-soft)",
                      }}
                    >
                      <span className="text-[14px]  text-slate-700 font-sans tracking-tight">
                        {opt.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettingField(
                            "attachments",
                            opt.field,
                            !layoutSettings.attachments[opt.field],
                          )
                        }
                        className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none"
                        style={{
                          background: layoutSettings.attachments[opt.field]
                            ? "var(--q-toggle-on)"
                            : "var(--q-toggle-off)",
                        }}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                            layoutSettings.attachments[opt.field]
                              ? "translate-x-4"
                              : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Metadata header toggles */}
              <div className="space-y-3.5 pt-5">
                <h3
                  className="text-[15px] text-white uppercase tracking-wider flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-sans  relative overflow-hidden"
                  style={{
                    background: "var(--q-header-gradient)",
                    backdropFilter: "blur(20px) saturate(180%)",
                    WebkitBackdropFilter: "blur(20px) saturate(180%)",
                    boxShadow: "var(--q-section-shadow)",
                    border: "1px solid var(--q-section-border)",
                  }}
                >
                  <FileText className="size-4 text-white" />
                  <span>প্রশ্নের মেটাডাটা (হেডার)</span>
                </h3>
                <div className="space-y-2">
                  {[
                    { field: "className", label: "শ্রেণির নাম" },
                    { field: "subjectName", label: "বিষয়ের নাম" },
                    { field: "chapterName", label: "অধ্যায়ের নাম" },
                    { field: "setCode", label: "সেট কোড" },
                    {
                      field: "programName",
                      label: "প্রোগ্রাম/পরীক্ষার নাম",
                    },
                    { field: "instructions", label: "নির্দেশনাবলি" },
                  ].map((opt) => (
                    <div
                      key={opt.field}
                      className="flex items-center justify-between px-3 py-2 rounded-xl transition"
                      style={{
                        background: "var(--q-card-bg)",
                        border: "1px solid var(--q-card-border-soft)",
                      }}
                    >
                      <span className="text-[14px]  text-slate-700 font-sans tracking-tight">
                        {opt.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettingField(
                            "metadata",
                            opt.field,
                            !layoutSettings.metadata[opt.field],
                          )
                        }
                        className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none"
                        style={{
                          background: layoutSettings.metadata[opt.field]
                            ? "var(--q-toggle-on)"
                            : "var(--q-toggle-off)",
                        }}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                            layoutSettings.metadata[opt.field]
                              ? "translate-x-4"
                              : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Layout controls */}
              <div className="space-y-3.5 pt-5">
                <h3
                  className="text-[15px] text-white uppercase tracking-wider flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-sans relative overflow-hidden"
                  style={{
                    background: "var(--q-header-gradient)",
                    backdropFilter: "blur(20px) saturate(180%)",
                    WebkitBackdropFilter: "blur(20px) saturate(180%)",
                    boxShadow: "var(--q-section-shadow)",
                    border: "1px solid var(--q-section-border)",
                  }}
                >
                  <Sliders className="size-4 text-white" />
                  <span>ডকুমেন্ট কাস্টমাইজেশন</span>
                </h3>
                <div className="space-y-3">
                  {/* Paper size */}
                  <div
                    className="space-y-1.5 p-3 rounded-xl"
                    style={{
                      background: "var(--q-card-bg)",
                      border: "1px solid var(--q-card-border-soft)",
                    }}
                  >
                    <label className="text-[12px] font-extrabold text-slate-700 block font-bengali">
                      কাগজের সাইজ
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {PAPER_SIZES_META.map((paper) => {
                        const isSelected =
                          layoutSettings.paperSize === paper.id;
                        return (
                          <button
                            key={paper.id}
                            onClick={() =>
                              updateSettingField(null, "paperSize", paper.id)
                            }
                            className="flex flex-col items-center justify-center p-2 border rounded-xl transition cursor-pointer select-none"
                            style={
                              isSelected
                                ? {
                                    background: "var(--q-selected-bg)",
                                    border:
                                      "1.5px solid var(--q-selected-border)",
                                    color: "var(--q-selected-text)",
                                  }
                                : {
                                    background: "white",
                                    borderColor: "rgba(203,213,225,0.8)",
                                    color: "#64748b",
                                  }
                            }
                          >
                            <div className="h-14 w-full flex items-center justify-center bg-slate-50/50 rounded-lg mb-1.5 border border-slate-100 shadow-sm relative overflow-hidden">
                              <div
                                className={`bg-white border border-slate-300 rounded shadow-sm transition-all ${
                                  isSelected ? "border-[var(--purple-400)]" : ""
                                }`}
                                style={{
                                  width: `${paper.w}px`,
                                  height: `${paper.h}px`,
                                }}
                              />
                            </div>
                            <span className="text-[11px] font-bold">
                              {paper.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Page Setup trigger button */}
                  <button
                    type="button"
                    onClick={onOpenPageSetup}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl transition cursor-pointer select-none"
                    style={{
                      background: "var(--q-card-bg)",
                      border: "1.5px solid var(--q-tab-switcher-border)",
                    }}
                  >
                    <div>
                      <span
                        className="text-[13px] font-bold font-bengali"
                        style={{ color: "var(--q-selected-text)" }}
                      >
                        পেজ সেটাপ (মার্জিন)
                      </span>
                    </div>
                    <Sliders
                      className="size-4"
                      style={{ color: "var(--q-selected-text)" }}
                    />
                  </button>

                  {/* Columns layout cards */}
                  <div
                    className="space-y-1.5 p-3 rounded-xl"
                    style={{
                      background: "var(--q-card-bg)",
                      border: "1px solid var(--q-card-border-soft)",
                    }}
                  >
                    <label className="text-[12px] font-extrabold text-slate-700 block font-bengali">
                      কলাম বিন্যাস
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        {
                          id: 1,
                          label: "১ কলাম",
                          content: (
                            <div className="h-8 w-6 bg-slate-300 rounded-sm shadow-sm" />
                          ),
                        },
                        {
                          id: 2,
                          label: "২ কলাম",
                          content: (
                            <div className="flex gap-1.5">
                              <div className="h-8 w-2.5 bg-slate-300 rounded-sm shadow-sm" />
                              <div className="h-8 w-2.5 bg-slate-300 rounded-sm shadow-sm" />
                            </div>
                          ),
                        },
                        {
                          id: 3,
                          label: "৩ কলাম",
                          content: (
                            <div className="flex gap-1">
                              <div className="h-8 w-1.5 bg-slate-300 rounded-sm shadow-sm" />
                              <div className="h-8 w-1.5 bg-slate-300 rounded-sm shadow-sm" />
                              <div className="h-8 w-1.5 bg-slate-300 rounded-sm shadow-sm" />
                            </div>
                          ),
                        },
                      ].map((col) => {
                        const isSelected = layoutSettings.columns === col.id;
                        return (
                          <button
                            key={col.id}
                            onClick={() =>
                              updateSettingField(null, "columns", col.id)
                            }
                            className="flex flex-col items-center justify-center p-2 border rounded-xl transition cursor-pointer select-none"
                            style={
                              isSelected
                                ? {
                                    background: "var(--q-selected-bg)",
                                    border:
                                      "1.5px solid var(--q-selected-border)",
                                    color: "var(--q-selected-text)",
                                  }
                                : {
                                    background: "white",
                                    borderColor: "rgba(203,213,225,0.8)",
                                    color: "#64748b",
                                  }
                            }
                          >
                            <div className="h-14 w-full flex items-center justify-center bg-slate-50/50 rounded-lg mb-1.5 border border-slate-100 shadow-sm relative overflow-hidden">
                              {col.content}
                            </div>
                            <span className="text-[11px] font-bold">
                              {col.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Column Divider card with sliders */}
                  <div
                    className="p-3.5 rounded-xl space-y-2.5"
                    style={{
                      background: "rgba(248,246,255,0.85)",
                      border: "1px solid rgba(167,139,250,0.2)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold text-slate-700 font-bengali">
                        কলাম ডিভাইডার
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettingField(
                            null,
                            "columnDivider",
                            !layoutSettings.columnDivider,
                          )
                        }
                        className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none"
                        style={{
                          background: layoutSettings.columnDivider
                            ? "var(--q-toggle-on)"
                            : "var(--q-toggle-off)",
                        }}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                            layoutSettings.columnDivider
                              ? "translate-x-4"
                              : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Gaps box */}
                    <div
                      className="rounded-xl p-3 space-y-3"
                      style={{
                        background: "rgba(255,255,255,0.9)",
                        border: "1px solid var(--q-card-border)",
                      }}
                    >
                      {/* Question Bottom Gap slider (Always Visible) */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[12px] tracking-wide font-semibold text-slate-700 font-sans ">
                          <span>প্রশ্নের নিচের গ্যাপ</span>
                          <span className="font-sans text-[11px] text-slate-500">
                            {layoutSettings.lineSpacing}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="50"
                          value={layoutSettings.lineSpacing}
                          onChange={(e) =>
                            updateSettingField(
                              null,
                              "lineSpacing",
                              parseInt(e.target.value),
                            )
                          }
                          className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--q-slider-accent)] mt-1"
                        />
                      </div>

                      {/* Line Height slider (Always Visible) */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[12px] font-semibold text-slate-700 font-sans tracking-wide">
                          <span>লাইন হাইট</span>
                          <span className="font-sans text-[11px] text-slate-500">
                            {layoutSettings.lineHeight ?? 1.5}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0.8"
                          max="3.0"
                          step="0.05"
                          value={layoutSettings.lineHeight ?? 1.5}
                          onChange={(e) =>
                            updateSettingField(
                              null,
                              "lineHeight",
                              parseFloat(e.target.value),
                            )
                          }
                          className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--q-slider-accent)] mt-1"
                        />
                      </div>

                      {/* Column Divider Controls (Only Visible when Column Divider is ON) */}
                      {layoutSettings.columnDivider && (
                        <>
                          {/* Column Gap slider */}
                          <div className="space-y-1 pt-1.5 border-t border-slate-100">
                            <div className="flex justify-between text-[12px] font-semibold text-slate-700 font-sans tracking-wide">
                              <span>কলামের গ্যাপ</span>
                              <span className="font-sans text-[11px] text-slate-500">
                                {layoutSettings.columnGap}px
                              </span>
                            </div>
                            <input
                              type="range"
                              min="5"
                              max="40"
                              value={layoutSettings.columnGap}
                              onChange={(e) =>
                                updateSettingField(
                                  null,
                                  "columnGap",
                                  parseInt(e.target.value),
                                )
                              }
                              className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--q-slider-accent)] mt-1"
                            />
                          </div>

                          {/* Height / Length Slider */}
                          <div className="space-y-1 pt-1.5 border-t border-slate-100">
                            <div className="flex justify-between text-[12px] font-semibold text-slate-700 font-sans tracking-wide">
                              <span>ডিভাইডারের দৈর্ঘ্য / হাইট</span>
                              <span className="font-sans text-[11px] text-slate-500">
                                {layoutSettings.columnDividerHeight ?? 100}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="100"
                              step="1"
                              value={layoutSettings.columnDividerHeight ?? 100}
                              onChange={(e) =>
                                updateSettingField(
                                  null,
                                  "columnDividerHeight",
                                  parseInt(e.target.value),
                                )
                              }
                              className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--q-slider-accent)] mt-1"
                            />
                          </div>

                          {/* Thickness Slider */}
                          <div className="space-y-1 pt-1.5 border-t border-slate-100">
                            <div className="flex justify-between text-[12px] font-semibold text-slate-700 font-sans tracking-wide">
                              <span>ডিভাইডার থিকনেস (সাইজ)</span>
                              <span className="font-sans text-[11px] text-slate-500">
                                {layoutSettings.columnDividerWidth ?? 0.25}px
                              </span>
                            </div>
                            <input
                              type="range"
                              min="0.25"
                              max="8"
                              step="0.25"
                              value={layoutSettings.columnDividerWidth ?? 0.25}
                              onChange={(e) =>
                                updateSettingField(
                                  null,
                                  "columnDividerWidth",
                                  parseFloat(e.target.value),
                                )
                              }
                              className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--q-slider-accent)] mt-1"
                            />
                          </div>

                          {/* Color & Opacity Picker */}
                          <div className="space-y-1.5 pt-1.5 border-t border-slate-100">
                            <div className="flex justify-between items-center text-[12px] font-semibold text-slate-700 font-sans tracking-wide">
                              <span>ডিভাইডার কালার</span>
                              <input
                                type="color"
                                value={
                                  layoutSettings.columnDividerColor || "#cbd5e1"
                                }
                                onChange={(e) =>
                                  updateSettingField(
                                    null,
                                    "columnDividerColor",
                                    e.target.value,
                                  )
                                }
                                className="size-5 rounded border border-slate-200 cursor-pointer p-0 bg-transparent"
                              />
                            </div>
                            <div className="flex items-center gap-1.5 pt-0.5">
                              {[
                                { label: "কালো", color: "#000000" },
                                { label: "ডার্ক গ্রে", color: "#334155" },
                                { label: "মিডিয়াম গ্রে", color: "#64748b" },
                                { label: "লাইট গ্রে", color: "#cbd5e1" },
                                { label: "ভায়োলেট", color: "#6d28d9" },
                              ].map((item) => (
                                <button
                                  key={item.color}
                                  type="button"
                                  onClick={() =>
                                    updateSettingField(
                                      null,
                                      "columnDividerColor",
                                      item.color,
                                    )
                                  }
                                  className={`h-4 w-4 rounded-full border transition-all ${
                                    (layoutSettings.columnDividerColor ||
                                      "#cbd5e1") === item.color
                                      ? "ring-2 ring-[var(--q-ring-color)] ring-offset-1 scale-110"
                                      : "border-slate-200 hover:scale-105"
                                  }`}
                                  style={{ backgroundColor: item.color }}
                                  title={item.label}
                                />
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Font Selection */}
                  <div
                    className="space-y-1.5 p-3 rounded-xl"
                    style={{
                      background: "var(--q-card-bg)",
                      border: "1px solid var(--q-card-border-soft)",
                    }}
                  >
                    <label className="text-[12px] font-semibold text-slate-700 block">
                      বাংলা ফন্ট
                    </label>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="w-full h-9 px-3 border border-slate-200 bg-white hover:border-[var(--purple-400)] focus:outline-none transition-all rounded-xl text-xs font-bold text-slate-700 flex justify-between items-center shadow-sm cursor-pointer select-none">
                          <span>
                            {FONT_OPTIONS.find((f) => f.value === activeFont)
                              ?.label || activeFont}
                          </span>
                          <ChevronDown className="size-3.5 text-slate-400" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-white/95 backdrop-blur-xl border border-slate-200 rounded-xl shadow-xl p-1.5 space-y-0.5 z-[100] w-[var(--radix-dropdown-menu-trigger-width)]">
                        {FONT_OPTIONS.map((font) => {
                          const isSelected = activeFont === font.value;
                          return (
                            <DropdownMenuItem
                              key={font.value}
                              onSelect={() =>
                                updateSettingField(
                                  null,
                                  "fontFamily",
                                  font.value,
                                )
                              }
                              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-between cursor-pointer focus:bg-[var(--q-dropdown-selected-bg)] focus:text-[var(--q-dropdown-selected-text)] hover:bg-slate-50 group ${
                                isSelected
                                  ? "bg-[var(--q-dropdown-selected-bg)] text-[var(--q-dropdown-selected-text)]"
                                  : "text-slate-700"
                              }`}
                            >
                              <span>{font.label}</span>
                              {isSelected && (
                                <span className="size-1.5 rounded-full bg-[var(--purple-600)]" />
                              )}
                            </DropdownMenuItem>
                          );
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Prefix Prefix style */}
                  <div
                    className="space-y-1.5 p-3 rounded-xl"
                    style={{
                      background: "var(--q-card-bg)",
                      border: "1px solid var(--q-card-border-soft)",
                    }}
                  >
                    <label className="text-[12px] font-semibold text-slate-700 block">
                      অপশন স্টাইল
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {["◯", "()", ".", ")"].map((style) => {
                        const isSelected =
                          (layoutSettings.optionStyle || "()") === style;
                        return (
                          <button
                            key={style}
                            type="button"
                            onClick={() =>
                              updateSettingField(null, "optionStyle", style)
                            }
                            className="py-1.5 border rounded-lg text-xs font-bold transition flex items-center justify-center cursor-pointer select-none"
                            style={
                              isSelected
                                ? {
                                    background: "var(--q-selected-bg)",
                                    border:
                                      "1.5px solid var(--q-selected-border)",
                                    color: "var(--q-selected-text)",
                                  }
                                : {
                                    background: "white",
                                    borderColor: "rgba(203,213,225,0.8)",
                                    color: "#64748b",
                                  }
                            }
                          >
                            {style === "◯" ? (
                              <span className="inline-block size-3.5 rounded-full border-2 border-current" />
                            ) : (
                              style
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Font sizes */}
                  <div
                    className="space-y-1.5 p-3 rounded-xl"
                    style={{
                      background: "var(--q-card-bg)",
                      border: "1px solid var(--q-card-border-soft)",
                    }}
                  >
                    <div className="flex justify-between text-[12px] font-semibold text-slate-700 font-bengali">
                      <span>ফন্ট সাইজ</span>
                      <span className="font-sans">
                        {layoutSettings.fontSize}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="12"
                      max="24"
                      value={layoutSettings.fontSize}
                      onChange={(e) =>
                        updateSettingField(
                          null,
                          "fontSize",
                          parseInt(e.target.value),
                        )
                      }
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--q-slider-accent)] mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Branding controls */}
              <div className="space-y-3.5 pt-5">
                <h3
                  className="text-[15px] text-white uppercase tracking-wider flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-sans font-semibold relative overflow-hidden"
                  style={{
                    background: "var(--q-header-gradient)",
                    backdropFilter: "blur(20px) saturate(180%)",
                    WebkitBackdropFilter: "blur(20px) saturate(180%)",
                    boxShadow: "var(--q-section-shadow)",
                    border: "1px solid var(--q-section-border)",
                  }}
                >
                  <Award className="size-4 text-white" />
                  <span>ব্র্যান্ডিং</span>
                </h3>
                <div className="space-y-2">
                  {[
                    { field: "logo", label: "লোগো", hasConfig: true },
                    { field: "header", label: "হেডার", hasConfig: true },
                    { field: "footer", label: "ফুটার", hasConfig: true },
                    { field: "watermark", label: "জলছাপ", hasConfig: true },
                    { field: "address", label: "ঠিকানা", hasConfig: false },
                  ].map((opt) => (
                    <div
                      key={opt.field}
                      className="flex items-center justify-between px-3 py-2 rounded-xl transition"
                      style={{
                        background: "var(--q-card-bg)",
                        border: "1px solid var(--q-card-border-soft)",
                      }}
                    >
                      <span className="text-[13px] font-semibold text-slate-700 font-sans tracking-tight">
                        {opt.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateSettingField(
                              "branding",
                              opt.field,
                              !layoutSettings.branding[opt.field],
                            )
                          }
                          className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none"
                          style={{
                            background: layoutSettings.branding[opt.field]
                              ? "var(--q-toggle-on)"
                              : "var(--q-toggle-off)",
                          }}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                              layoutSettings.branding[opt.field]
                                ? "translate-x-4"
                                : "translate-x-0"
                            }`}
                          />
                        </button>
                        {opt.hasConfig && (
                          <button
                            type="button"
                            onClick={() => {
                              if (opt.field === "logo") {
                                onOpenLogoSettings();
                              } else if (opt.field === "header") {
                                onOpenHeaderSettings();
                              } else if (opt.field === "footer") {
                                onOpenFooterSettings();
                              } else if (opt.field === "watermark") {
                                onOpenWatermarkSettings();
                              }
                            }}
                            className="p-1.5 rounded-lg transition-all duration-200 hover:bg-[var(--q-config-hover-bg)] active:scale-95 cursor-pointer text-[var(--q-config-icon-color)] hover:text-[var(--q-config-icon-hover)]"
                          >
                            <Sliders className="size-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "download" && (
            <motion.div
              key="download"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="p-6 rounded-2xl space-y-4 text-center"
              style={{
                background: "var(--q-panel-bg)",
                backdropFilter: "blur(24px) saturate(160%)",
                WebkitBackdropFilter: "blur(24px) saturate(160%)",
                border: "1px solid var(--q-panel-border)",
                boxShadow: "0 8px 32px rgba(144,14,176,0.08)",
              }}
            >
              <div
                className="p-4 rounded-full w-fit mx-auto"
                style={{
                  background: "var(--q-selected-bg)",
                  border: "1.5px solid var(--q-card-border)",
                  color: "var(--q-selected-text)",
                }}
              >
                <Download className="size-8" />
              </div>
              <h3
                className="text-[15px] font-bold font-bengali"
                style={{ color: "var(--purple-800)" }}
              >
                প্রশ্নপত্র PDF ডাউনলোড অথবা প্রিন্ট করুন
              </h3>
              <p className="text-[12px] text-slate-500 leading-relaxed font-medium font-bengali">
                আপনার নির্বাচিত সেটিংস অনুযায়ী সরাসরি PDF ফাইল ডাউনলোড করতে নিচের
                বাটনে ক্লিক করুন। প্রিন্ট লেআউটে সাইডবার ও সেটিংস অংশ
                স্বয়ংক্রিয়ভাবে বাদ পড়বে।
              </p>

              {/* Active Paper Setup Summary */}
              <div
                className="flex flex-wrap items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[11px] font-semibold text-slate-600"
                style={{
                  background: "var(--q-card-bg)",
                  border: "1px solid var(--q-card-border-soft)",
                }}
              >
                <span>কাগজ: {layoutSettings.paperSize || "A4"}</span>
                <span>•</span>
                <span>
                  কলাম:{" "}
                  {(layoutSettings.columns || 1).toLocaleString("bn-BD")}টি
                </span>
                <span>•</span>
                <span>
                  ফন্ট:{" "}
                  {FONT_OPTIONS.find((f) => f.value === activeFont)?.label?.split(
                    " (",
                  )[0] || activeFont}
                </span>
              </div>

              {/* Optional AES-256 Password Protection */}
              <div
                className="rounded-xl p-3 space-y-2.5 text-left"
                style={{
                  background: "var(--q-card-bg)",
                  border: "1px solid var(--q-card-border-soft)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lock className="size-3.5 text-[#900EB0] shrink-0" />
                    <span className="text-xs font-bold text-slate-700">
                      Password দিয়ে সুরক্ষিত করুন
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !protectWithPassword;
                      setProtectWithPassword(next);
                      if (!next) {
                        setPdfPassword("");
                        setPdfConfirmPassword("");
                      }
                    }}
                    className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none"
                    style={{
                      background: protectWithPassword
                        ? "var(--q-toggle-on)"
                        : "var(--q-toggle-off)",
                    }}
                    aria-label="Password দিয়ে PDF সুরক্ষিত করুন"
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                        protectWithPassword ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {protectWithPassword && (
                  <div className="space-y-2.5 pt-1 border-t border-purple-200/50">
                    <p className="text-[11px] text-slate-500 leading-snug">
                      AES-256 পাসওয়ার্ড ব্রাউজারেই যুক্ত হবে (সার্ভারে সংরক্ষণ হয়
                      না)।
                    </p>

                    <div className="relative">
                      <input
                        type={showPdfPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={pdfPassword}
                        disabled={isDownloadingPdf}
                        onChange={(e) => setPdfPassword(e.target.value)}
                        placeholder="Password লিখুন (কমপক্ষে ৮ অক্ষর)"
                        className="w-full h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-xs font-sans text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#900EB0]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPdfPassword((p) => !p)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={
                          showPdfPassword
                            ? "Password লুকান"
                            : "Password দেখুন"
                        }
                      >
                        {showPdfPassword ? (
                          <EyeOff className="size-3.5" />
                        ) : (
                          <Eye className="size-3.5" />
                        )}
                      </button>
                    </div>

                    <PasswordStrength
                      password={pdfPassword}
                      strength={pdfPasswordStrength}
                    />

                    <div className="relative">
                      <input
                        type={showPdfConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={pdfConfirmPassword}
                        disabled={isDownloadingPdf}
                        onChange={(e) => setPdfConfirmPassword(e.target.value)}
                        placeholder="আবার Password লিখুন"
                        className="w-full h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-xs font-sans text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#900EB0]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPdfConfirmPassword((p) => !p)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={
                          showPdfConfirmPassword
                            ? "Password লুকান"
                            : "Password দেখুন"
                        }
                      >
                        {showPdfConfirmPassword ? (
                          <EyeOff className="size-3.5" />
                        ) : (
                          <Eye className="size-3.5" />
                        )}
                      </button>
                    </div>

                    {(pdfPassword || pdfConfirmPassword) &&
                      !pdfPasswordValidation.valid &&
                      pdfPasswordValidation.message && (
                        <p className="text-[11px] font-semibold text-rose-600">
                          {pdfPasswordValidation.message}
                        </p>
                      )}
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadAction}
                  disabled={
                    isDownloadingPdf ||
                    (protectWithPassword && !pdfPasswordValidation.valid)
                  }
                  className="w-full py-3 text-white rounded-xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-65 disabled:cursor-not-allowed"
                  style={{
                    background: "var(--q-header-gradient)",
                    boxShadow: "var(--q-print-btn-shadow)",
                  }}
                >
                  {isDownloadingPdf ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>
                        {protectWithPassword
                          ? "সুরক্ষিত PDF তৈরি হচ্ছে..."
                          : "PDF তৈরি হচ্ছে..."}
                      </span>
                    </>
                  ) : protectWithPassword ? (
                    <>
                      <ShieldCheck className="size-4" />
                      <span>Password সহ PDF ডাউনলোড করুন</span>
                    </>
                  ) : (
                    <>
                      <Download className="size-4" />
                      <span>PDF ডাউনলোড করুন</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all border border-purple-200 bg-white hover:bg-purple-50 text-purple-800"
                >
                  <Printer className="size-3.5" />
                  <span>প্রিন্ট করুন</span>
                </button>

                <Link
                  to="/dashboard/pdf-protect"
                  className="block pt-1 text-[11px] font-semibold text-[#720A7B] hover:underline"
                >
                  অন্য যেকোনো PDF-এ Password দিতে → PDF সুরক্ষা টুল
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
