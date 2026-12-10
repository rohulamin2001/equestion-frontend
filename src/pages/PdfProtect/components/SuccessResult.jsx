import { CheckCircle2, Download, RotateCcw } from "lucide-react";

export default function SuccessResult({
  outputFileName,
  onDownloadAgain,
  onProtectAnother,
}) {
  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-emerald-50/70 border border-emerald-200/90 text-center space-y-4">
      <div className="mx-auto size-14 rounded-2xl bg-emerald-500/15 text-emerald-600 border border-emerald-500/25 flex items-center justify-center">
        <CheckCircle2 className="size-7" />
      </div>

      <div className="space-y-1">
        <h3 className="text-lg font-bold text-emerald-900">
          PDF সফলভাবে সুরক্ষিত হয়েছে!
        </h3>
        <p className="text-xs sm:text-sm text-emerald-800/80 font-medium">
          সুরক্ষিত ফাইলের নাম:{" "}
          <span className="font-sans font-bold text-emerald-950">
            {outputFileName}
          </span>
        </p>
        <p className="text-xs text-emerald-700">
          PDF Download শুরু হয়েছে। নিরাপত্তা নিশ্চিত করতে Password আলাদা নিরাপদ
          স্থানে সংরক্ষণ করুন।
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onDownloadAgain}
          className="w-full sm:w-auto px-6 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: "var(--q-header-gradient)",
            boxShadow: "var(--q-print-btn-shadow)",
          }}
        >
          <Download className="size-4" />
          <span>Protected PDF ডাউনলোড করুন</span>
        </button>

        <button
          type="button"
          onClick={onProtectAnother}
          className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition"
        >
          <RotateCcw className="size-4" />
          <span>আরেকটি PDF সুরক্ষিত করুন</span>
        </button>
      </div>
    </div>
  );
}
