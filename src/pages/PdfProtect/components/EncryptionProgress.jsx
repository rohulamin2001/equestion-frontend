import { Loader2, Shield } from "lucide-react";
import {
  PROCESSING_STAGE_LABELS,
  PROTECTION_STATES,
} from "../config/pdfProtector.constants.js";

const ORDERED_STAGES = [
  { key: PROTECTION_STATES.VALIDATING, label: "PDF যাচাই" },
  { key: PROTECTION_STATES.LOADING_ENGINE, label: "Engine লোড" },
  { key: PROTECTION_STATES.ENCRYPTING, label: "AES-256 এনক্রিপ্ট" },
  { key: PROTECTION_STATES.VERIFYING, label: "সুরক্ষা যাচাই" },
  { key: PROTECTION_STATES.DOWNLOADING, label: "Download" },
];

export default function EncryptionProgress({ status }) {
  const currentLabel =
    PROCESSING_STAGE_LABELS[status] || "PDF সুরক্ষিত করা হচ্ছে...";
  const activeIdx = Math.max(
    0,
    ORDERED_STAGES.findIndex((s) => s.key === status),
  );

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-purple-50/70 border border-purple-200/80 space-y-4 text-center">
      <div className="mx-auto size-12 rounded-2xl bg-[#900EB0]/12 text-[#900EB0] flex items-center justify-center">
        <Loader2 className="size-6 animate-spin" />
      </div>

      <div className="space-y-1">
        <p className="text-sm sm:text-base font-bold text-slate-800">
          {currentLabel}
        </p>
        <p className="text-xs text-slate-500 font-medium">
          প্রসেসিং চলাকালে অনুগ্রহ করে পেজটি বন্ধ করবেন না।
        </p>
      </div>

      {/* Indeterminate progress bar (never shows fake percentage) */}
      <div className="w-full h-2 rounded-full bg-purple-100 overflow-hidden">
        <div
          className="h-full w-1/3 rounded-full animate-pulse"
          style={{
            background: "var(--q-header-gradient)",
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {ORDERED_STAGES.map((stage, idx) => {
          const isDone = idx < activeIdx;
          const isCurrent = idx === activeIdx;
          return (
            <span
              key={stage.key}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                isCurrent
                  ? "bg-[#900EB0] text-white border-[#900EB0]"
                  : isDone
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-white/70 text-slate-400 border-slate-200"
              }`}
            >
              <Shield className="size-3" />
              <span>{stage.label}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
