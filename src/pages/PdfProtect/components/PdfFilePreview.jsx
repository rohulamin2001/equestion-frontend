import { AlertTriangle, FileText, RefreshCw, Trash2 } from "lucide-react";
import { useRef } from "react";
import { ERROR_CODES, ERROR_MESSAGES } from "../config/pdfProtector.constants.js";

export default function PdfFilePreview({
  fileMetadata,
  hasSignatureHint,
  signatureAcknowledged,
  onToggleSignatureAcknowledged,
  onReplaceFile,
  onRemoveFile,
  disabled = false,
}) {
  const replaceInputRef = useRef(null);

  if (!fileMetadata) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-11 rounded-xl bg-[#900EB0]/12 text-[#900EB0] border border-[#900EB0]/20 flex items-center justify-center shrink-0">
            <FileText className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate">
              {fileMetadata.name}
            </p>
            <p className="text-xs text-slate-500 font-medium font-sans mt-0.5">
              সাইজ: {fileMetadata.formattedSize} • বৈধ PDF
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={replaceInputRef}
            type="file"
            accept="application/pdf,.pdf"
            disabled={disabled}
            onChange={(e) => {
              const nextFile = e.target.files?.[0];
              if (nextFile) onReplaceFile(nextFile);
              e.target.value = "";
            }}
            className="hidden"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => replaceInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-purple-200 bg-white text-[#720A7B] hover:bg-purple-100/60 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className="size-3.5" />
            <span>পরিবর্তন করুন</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onRemoveFile}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 className="size-3.5" />
            <span>সরান</span>
          </button>
        </div>
      </div>

      {hasSignatureHint && (
        <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 space-y-2 text-xs">
          <div className="flex items-start gap-2">
            <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Digital Signature সতর্কতা</p>
              <p className="leading-relaxed mt-0.5 text-amber-800">
                {ERROR_MESSAGES[ERROR_CODES.SIGNATURE_WARNING]} Signature-সংবেদনশীল
                ডকুমেন্ট হলে এটি Protect না করার পরামর্শ দেওয়া হচ্ছে।
              </p>
            </div>
          </div>
          <label className="flex items-center gap-2 pl-6 cursor-pointer select-none font-semibold text-amber-900">
            <input
              type="checkbox"
              checked={signatureAcknowledged}
              disabled={disabled}
              onChange={(e) => onToggleSignatureAcknowledged(e.target.checked)}
              className="rounded border-amber-400 text-[#900EB0] focus:ring-[#900EB0]"
            />
            <span>
              হ্যাঁ, Digital Signature অকার্যকর হতে পারে জেনেও আমি এগোতে চাই
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
