import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Coffee,
  FileText,
  Info,
  Palette,
  Plus,
  RotateCcw,
  Type,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  ACCENT_COLOR_PRESETS,
  DAY_OPTIONS,
  PAPER_SIZE_OPTIONS,
  ROUTINE_FONT_OPTIONS,
  ROUTINE_TEMPLATES,
  WORKING_DAY_PRESETS,
} from "../constants/routineTemplates";

const PANEL_TABS = [
  { id: "design", label: "ডিজাইন", icon: Palette },
  { id: "fonts", label: "ফন্ট", icon: Type },
  { id: "schedule", label: "সময়সূচি", icon: Clock },
  { id: "info", label: "তথ্য", icon: FileText },
];

const FONT_SIZE_CONTROLS = [
  { key: "headerFontSize", boldKey: "headerBold", defaultBold: true, label: "প্রতিষ্ঠানের নাম (হেডার)", min: 14, max: 40, defaultVal: 22 },
  { key: "addressFontSize", boldKey: "addressBold", defaultBold: false, label: "ঠিকানা (অ্যাড্রেস)", min: 9, max: 24, defaultVal: 12 },
  { key: "titleFontSize", boldKey: "titleBold", defaultBold: true, label: "রুটিনের শিরোনাম", min: 11, max: 28, defaultVal: 16 },
  { key: "subtitleFontSize", boldKey: "subtitleBold", defaultBold: false, label: "উপ-শিরোনাম", min: 9, max: 24, defaultVal: 12 },
  { key: "metaFontSize", boldKey: "metaBold", defaultBold: false, label: "শ্রেণি / শাখা / শিফট", min: 10, max: 24, defaultVal: 13 },
  { key: "tableHeaderFontSize", boldKey: "tableHeaderBold", defaultBold: true, label: "টেবিল হেডার (বার / পিরিয়ড)", min: 9, max: 22, defaultVal: 13 },
  { key: "timeFontSize", boldKey: "timeBold", defaultBold: false, label: "পিরিয়ডের সময়", min: 8, max: 20, defaultVal: 10 },
  { key: "dayFontSize", boldKey: "dayBold", defaultBold: true, label: "বার কলাম (রবি, সোম...)", min: 9, max: 22, defaultVal: 13 },
  { key: "subjectFontSize", boldKey: "subjectBold", defaultBold: true, label: "বিষয়ের নাম (ঘর)", min: 9, max: 24, defaultVal: 13 },
  { key: "teacherFontSize", boldKey: "teacherBold", defaultBold: false, label: "শিক্ষকের নাম", min: 8, max: 20, defaultVal: 11 },
  { key: "roomFontSize", boldKey: "roomBold", defaultBold: false, label: "রুম নম্বর", min: 8, max: 20, defaultVal: 10 },
  { key: "breakFontSize", boldKey: "breakBold", defaultBold: true, label: "টিফিন বিরতি", min: 9, max: 22, defaultVal: 12 },
  { key: "footerFontSize", boldKey: "footerBold", defaultBold: false, label: "স্বাক্ষর ও ফুটার নোট", min: 9, max: 22, defaultVal: 12 },
];

export default function RoutineControlsPanel({
  routine,
  updateMetaField,
  updateDesignField,
  toggleWorkingDay,
  setWorkingDaysPreset,
  updatePeriod,
  addPeriodColumn,
  removePeriodColumn,
  movePeriodColumn,
}) {
  const [activeTab, setActiveTab] = useState("design");
  const design = routine?.design || {};
  const workingDays = routine?.workingDays || [];
  const periods = routine?.periods || [];

  return (
    <div className="flex flex-col h-full bg-white font-bengali">
      {/* Tabs */}
      <div className="grid grid-cols-4 gap-1 p-2 h-[72px] border-b border-slate-100 bg-slate-50/70 shrink-0">
        {PANEL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-[13px] font-normal cursor-pointer transition ${
                active
                  ? "bg-white text-primary border border-slate-200/80 shadow-xs font-medium"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable tab body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === "design" && (
          <>
            {/* Quick editing hint */}
            <div className="flex items-start gap-2.5 rounded-xl border border-purple-200/80 bg-purple-50/70 px-3 py-2.5 text-xs sm:text-[13px] font-normal leading-relaxed text-purple-900">
              <Info className="size-4 text-primary shrink-0 mt-0.5" />
              <p>
                যেকোনো ঘরে ক্লিক করে বিষয়/শিক্ষক/রুম এডিট করুন • ডেস্কটপে টেনে
                এনে (drag &amp; drop) ঘর অদল-বদল করুন
              </p>
            </div>

            {/* Templates */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-slate-800 block">
                রুটিন টেমপ্লেট
              </label>
              <div className="space-y-2">
                {ROUTINE_TEMPLATES.map((tpl) => {
                  const selected = (design.templateId || "modern") === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => updateDesignField("templateId", tpl.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left cursor-pointer transition ${
                        selected
                          ? "border-primary bg-purple-50/60"
                          : "border-slate-200/80 bg-white hover:border-slate-300"
                      }`}
                    >
                      <span
                        className="size-5 rounded-md shrink-0 border border-black/10"
                        style={{ backgroundColor: tpl.swatch }}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-800 truncate">
                          {tpl.name}
                        </div>
                        <div className="text-xs font-normal text-slate-500 truncate">
                          {tpl.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accent Color */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-slate-800 block">
                থিম কালার
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_COLOR_PRESETS.map((c) => {
                  const selected =
                    (design.accentColor || "#6d28d9") === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      title={c.label}
                      aria-label={c.label}
                      onClick={() => updateDesignField("accentColor", c.value)}
                      style={{ backgroundColor: c.value }}
                      className={`size-8 rounded-full cursor-pointer transition ${
                        selected ? "ring-2 ring-offset-2 ring-primary" : ""
                      }`}
                    />
                  );
                })}
                <input
                  type="color"
                  aria-label="কাস্টম থিম কালার"
                  value={design.accentColor || "#6d28d9"}
                  onChange={(e) =>
                    updateDesignField("accentColor", e.target.value)
                  }
                  className="size-8 rounded-full border border-slate-200 cursor-pointer bg-transparent p-0"
                />
              </div>
            </div>

            {/* Paper Size & Orientation */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-800 block">
                  পেপার সাইজ
                </label>
                <NativeSelect
                  size="md"
                  value={design.paperSize || "A4"}
                  onChange={(e) =>
                    updateDesignField("paperSize", e.target.value)
                  }
                  className="text-sm [&>option]:text-sm"
                >
                  {PAPER_SIZE_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-800 block">
                  ওরিয়েন্টেশন
                </label>
                <NativeSelect
                  size="md"
                  value={design.orientation || "landscape"}
                  onChange={(e) =>
                    updateDesignField("orientation", e.target.value)
                  }
                  className="text-sm [&>option]:text-sm"
                >
                  <option value="landscape">ল্যান্ডস্কেপ</option>
                  <option value="portrait">পোর্ট্রেট</option>
                </NativeSelect>
              </div>
            </div>

            {/* Table Layout Mode (Horizontal Toggle) */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-800 block">
                রুটিন লেআউট
              </label>
              <div
                role="group"
                aria-label="রুটিন লেআউট নির্বাচন"
                className="grid grid-cols-2 gap-1 rounded-[14px] bg-[#f3f0f8] p-1"
              >
                <button
                  type="button"
                  aria-pressed={(design.layoutMode || "days-as-rows") === "days-as-rows"}
                  onClick={() => updateDesignField("layoutMode", "days-as-rows")}
                  className={`rounded-[11px] py-2 px-2 text-xs sm:text-[13px] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#c48be0]/70 focus-visible:ring-offset-1 ${
                    (design.layoutMode || "days-as-rows") === "days-as-rows"
                      ? "bg-white text-[#8b0fb0] shadow-[0_2px_8px_-2px_rgba(70,20,110,0.2)]"
                      : "bg-transparent text-[#6d6482] hover:text-[#1f1533]"
                  }`}
                >
                  বার বামে
                </button>
                <button
                  type="button"
                  aria-pressed={design.layoutMode === "periods-as-rows"}
                  onClick={() => {
                    updateDesignField("layoutMode", "periods-as-rows");
                    if ((design.orientation || "landscape") !== "portrait") {
                      updateDesignField("orientation", "portrait");
                    }
                  }}
                  className={`rounded-[11px] py-2 px-2 text-xs sm:text-[13px] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#c48be0]/70 focus-visible:ring-offset-1 ${
                    design.layoutMode === "periods-as-rows"
                      ? "bg-white text-[#8b0fb0] shadow-[0_2px_8px_-2px_rgba(70,20,110,0.2)]"
                      : "bg-transparent text-[#6d6482] hover:text-[#1f1533]"
                  }`}
                >
                  পিরিয়ড বামে
                </button>
              </div>
              {design.layoutMode === "periods-as-rows" && (
                <p className="text-[11px] font-normal text-slate-500 leading-snug">
                  পিরিয়ড বামে থাকায় পেপার স্বয়ংক্রিয়ভাবে পোর্ট্রেট করা হয়েছে (উপরের ড্রপডাউন থেকে যেকোনো সময় বদলাতে পারবেন)।
                </p>
              )}
            </div>

            {/* Font Family */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-800 block">
                ফন্ট
              </label>
              <NativeSelect
                size="md"
                value={design.fontFamily || "SolaimanLipi"}
                onChange={(e) =>
                  updateDesignField("fontFamily", e.target.value)
                }
                className="text-sm [&>option]:text-sm"
              >
                {ROUTINE_FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            {/* Visibility toggles */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium text-slate-800 block">
                কী কী দেখাবেন
              </label>
              <div className="space-y-2">
                {[
                  { key: "showLogo", label: "প্রতিষ্ঠানের লোগো" },
                  { key: "showAddress", label: "ঠিকানা" },
                  { key: "showTime", label: "পিরিয়ডের সময়সূচি" },
                  { key: "showTeacher", label: "শিক্ষকের নাম" },
                  { key: "showRoom", label: "রুম নম্বর" },
                  { key: "showSignatures", label: "স্বাক্ষর লাইন" },
                  { key: "showFooterNote", label: "ফুটার নোট" },
                ].map((item) => {
                  const checked =
                    item.key === "showRoom"
                      ? Boolean(design[item.key])
                      : design[item.key] !== false;
                  return (
                    <label
                      key={item.key}
                      className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-100 bg-slate-50/50 text-sm font-normal text-slate-700 cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          updateDesignField(item.key, e.target.checked)
                        }
                        className="size-4 accent-primary cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === "fonts" && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-800">
                আলাদাভাবে ফন্ট সাইজ ও বোল্ড
              </span>
              <button
                type="button"
                onClick={() => {
                  FONT_SIZE_CONTROLS.forEach((ctrl) => {
                    updateDesignField(ctrl.key, ctrl.defaultVal);
                    updateDesignField(ctrl.boldKey, ctrl.defaultBold);
                  });
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-normal text-slate-600 cursor-pointer shrink-0"
              >
                <RotateCcw className="size-3.5" />
                <span>রিসেট</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {FONT_SIZE_CONTROLS.map((ctrl) => {
                const value = Number(design[ctrl.key] ?? ctrl.defaultVal);
                const isBold =
                  typeof design[ctrl.boldKey] === "boolean"
                    ? design[ctrl.boldKey]
                    : ctrl.defaultBold;
                return (
                  <div
                    key={ctrl.key}
                    className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`rt-fs-${ctrl.key}`}
                        className="text-sm font-normal text-slate-700 leading-snug"
                      >
                        {ctrl.label}
                      </label>
                      <span className="text-xs font-normal text-primary tabular-nums bg-white border border-purple-200/70 px-2 py-0.5 rounded-md shrink-0">
                        {value}px
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        id={`rt-fs-${ctrl.key}`}
                        type="range"
                        min={ctrl.min}
                        max={ctrl.max}
                        step={1}
                        value={value}
                        onChange={(e) =>
                          updateDesignField(ctrl.key, Number(e.target.value))
                        }
                        className="flex-1 min-w-0 accent-primary cursor-pointer"
                      />
                      <div
                        role="group"
                        aria-label={`${ctrl.label} ফন্ট স্টাইল`}
                        className="inline-flex items-center rounded-full border border-slate-200/90 bg-slate-200/60 p-0.5 shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => updateDesignField(ctrl.boldKey, false)}
                          aria-pressed={!isBold}
                          className={`px-2.5 py-1 rounded-full text-[11px] leading-none font-normal cursor-pointer transition-all duration-150 ${
                            !isBold
                              ? "bg-white text-slate-800 shadow-xs ring-1 ring-slate-200/90"
                              : "text-slate-500 hover:text-slate-700"
                          }`}
                        >
                          নরমাল
                        </button>
                        <button
                          type="button"
                          onClick={() => updateDesignField(ctrl.boldKey, true)}
                          aria-pressed={isBold}
                          className={`px-2.5 py-1 rounded-full text-[11px] leading-none font-bold cursor-pointer transition-all duration-150 ${
                            isBold
                              ? "bg-gradient-to-b from-purple-500 to-primary text-white shadow-xs ring-1 ring-purple-700/20"
                              : "text-slate-500 hover:text-slate-700"
                          }`}
                        >
                          বোল্ড
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "schedule" && (
          <>
            {/* Working Days */}
            <div className="rounded-[20px] border border-[#e8e4f0] bg-white p-4 text-[#1f1533]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-[15px] font-semibold text-[#1f1533]">
                  সাপ্তাহিক কার্যদিবস
                </h3>
                <span
                  aria-live="polite"
                  className="text-xs font-semibold text-[#8b0fb0] bg-[#f5e8fa] rounded-full px-2.5 py-0.5 tabular-nums shrink-0"
                >
                  {workingDays.length.toLocaleString("bn-BD")} দিন
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 rounded-[14px] bg-[#f3f0f8] p-1">
                {WORKING_DAY_PRESETS.map((preset) => {
                  const isActivePreset =
                    preset.days.length === workingDays.length &&
                    preset.days.every((d) => workingDays.includes(d));
                  const rangeLabel = preset.label.replace(/\s*\([^)]*\)\s*$/, "");
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActivePreset}
                      onClick={() => setWorkingDaysPreset(preset.days)}
                      className={`rounded-[11px] py-2 px-1 text-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#c48be0]/70 focus-visible:ring-offset-1 ${
                        isActivePreset
                          ? "bg-white text-[#8b0fb0] shadow-[0_2px_8px_-2px_rgba(70,20,110,0.2)]"
                          : "bg-transparent text-[#6d6482] hover:text-[#1f1533]"
                      }`}
                    >
                      <span className="block text-[13px] font-semibold leading-snug">
                        {preset.days.length.toLocaleString("bn-BD")} দিন
                      </span>
                      <span className="block text-[11px] font-normal leading-tight mt-0.5">
                        {rangeLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-4 gap-2 mt-3">
                {DAY_OPTIONS.map((day) => {
                  const active = workingDays.includes(day.key);
                  return (
                    <button
                      key={day.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleWorkingDay(day.key)}
                      className={`h-[42px] rounded-[14px] border p-0 flex items-center justify-center gap-1.5 text-[13px] xl:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#c48be0]/70 focus-visible:ring-offset-1 ${
                        active
                          ? "bg-[#8b0fb0] border-[#8b0fb0] text-white"
                          : "bg-white border-[#e3ddec] text-[#6d6482] hover:border-[#c48be0]/70"
                      }`}
                    >
                      <span>{day.shortLabel}</span>
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full transition-colors ${
                          active ? "bg-white" : "bg-[#d8d1e3]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Periods & Breaks */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-medium text-slate-800">
                  পিরিয়ড ও বিরতি ({periods.length}/১৪)
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => addPeriodColumn("period")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-purple-200 bg-purple-50/70 hover:bg-purple-100 text-sm font-normal text-primary cursor-pointer"
                >
                  <Plus className="size-4" />
                  <span>পিরিয়ড যোগ</span>
                </button>
                <button
                  type="button"
                  onClick={() => addPeriodColumn("break")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-sm font-normal text-amber-800 cursor-pointer"
                >
                  <Coffee className="size-4" />
                  <span>টিফিন বিরতি</span>
                </button>
              </div>

              <div className="space-y-2.5 pt-1">
                {periods.map((p, idx) => (
                  <div
                    key={p.key}
                    className={`rounded-xl border p-2.5 space-y-2 ${
                      p.type === "break"
                        ? "border-amber-200/80 bg-amber-50/40"
                        : "border-slate-200/80 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Input
                        value={p.label}
                        onChange={(e) =>
                          updatePeriod(p.key, { label: e.target.value })
                        }
                        placeholder="লেবেল"
                        className="h-9 text-sm font-normal flex-1 rounded-lg"
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePeriodColumn(idx, -1)}
                        title="বামে নিন"
                        className="size-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer disabled:opacity-35"
                      >
                        <ArrowLeft className="size-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === periods.length - 1}
                        onClick={() => movePeriodColumn(idx, 1)}
                        title="ডানে নিন"
                        className="size-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer disabled:opacity-35"
                      >
                        <ArrowRight className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePeriodColumn(p.key)}
                        title="মুছুন"
                        className="size-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center text-slate-500 cursor-pointer"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Input
                        value={p.startTime || ""}
                        onChange={(e) =>
                          updatePeriod(p.key, { startTime: e.target.value })
                        }
                        placeholder="শুরু (যেমন: ১০:০০)"
                        className="h-8 text-xs sm:text-[13px] font-normal rounded-lg"
                      />
                      <Input
                        value={p.endTime || ""}
                        onChange={(e) =>
                          updatePeriod(p.key, { endTime: e.target.value })
                        }
                        placeholder="শেষ (যেমন: ১০:৪৫)"
                        className="h-8 text-xs sm:text-[13px] font-normal rounded-lg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "info" && (
          <div className="space-y-3">
            {[
              { field: "title", label: "রুটিনের শিরোনাম", max: 120 },
              {
                field: "institutionName",
                label: "প্রতিষ্ঠানের নাম",
                max: 160,
              },
              {
                field: "institutionAddress",
                label: "প্রতিষ্ঠানের ঠিকানা",
                max: 220,
              },
              { field: "className", label: "শ্রেণি", max: 80 },
              { field: "section", label: "শাখা", max: 40 },
              { field: "shift", label: "শিফট", max: 40 },
              { field: "academicYear", label: "শিক্ষাবর্ষ", max: 20 },
              { field: "subtitle", label: "উপ-শিরোনাম (ঐচ্ছিক)", max: 160 },
              { field: "footerNote", label: "ফুটার নোট", max: 220 },
            ].map((item) => (
              <div key={item.field} className="space-y-1.5">
                <label
                  htmlFor={`rt-meta-${item.field}`}
                  className="text-sm font-medium text-slate-700 block"
                >
                  {item.label}
                </label>
                <Input
                  id={`rt-meta-${item.field}`}
                  value={routine?.[item.field] || ""}
                  maxLength={item.max}
                  onChange={(e) => updateMetaField(item.field, e.target.value)}
                  className="h-10 text-sm font-normal rounded-xl"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
