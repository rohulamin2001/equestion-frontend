import { FileUp, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

export default function PdfUpload({
  onFileSelect,
  disabled = false,
  isValidating = false,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files) => {
    if (disabled || !files || files.length === 0) return;
    onFileSelect(files[0]);
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label="PDF ফাইল নির্বাচন বা Drag & Drop করুন"
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setIsDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer?.files);
      }}
      className={`relative rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all duration-200 select-none ${
        disabled
          ? "opacity-60 cursor-not-allowed border-slate-200 bg-slate-50/60"
          : isDragging
            ? "border-[#900EB0] bg-[#900EB0]/[0.06] scale-[1.01] cursor-pointer shadow-md"
            : "border-[#900EB0]/25 hover:border-[#900EB0]/60 bg-white/60 hover:bg-purple-50/40 cursor-pointer"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        disabled={disabled}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
        className="hidden"
      />

      <div className="mx-auto mb-3 size-12 sm:size-14 rounded-2xl bg-[#900EB0]/10 text-[#900EB0] border border-[#900EB0]/20 flex items-center justify-center">
        {isValidating ? (
          <FileUp className="size-6 animate-bounce" />
        ) : (
          <UploadCloud className="size-6 sm:size-7" />
        )}
      </div>

      <p className="text-sm sm:text-base font-bold text-slate-800">
        {isValidating ? "PDF ফাইল যাচাই করা হচ্ছে..." : "আপনার PDF এখানে দিন"}
      </p>
      <p className="mt-1 text-xs sm:text-sm text-slate-500 font-medium">
        Drag &amp; Drop করুন অথবা নির্বাচন করতে ক্লিক করুন
      </p>

      <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200/70 text-[11px] font-bold text-[#720A7B]">
        <span>শুধুমাত্র PDF</span>
      </div>
    </div>
  );
}
