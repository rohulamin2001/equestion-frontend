import {
  AlertCircle,
  EyeOff,
  Lock,
  Share2,
  ShieldCheck,
} from "lucide-react";
import EncryptionProgress from "./components/EncryptionProgress.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import PasswordForm from "./components/PasswordForm.jsx";
import PdfFilePreview from "./components/PdfFilePreview.jsx";
import PdfUpload from "./components/PdfUpload.jsx";
import PrivacyNotice from "./components/PrivacyNotice.jsx";
import SuccessResult from "./components/SuccessResult.jsx";
import {
  MAX_FILE_SIZE_MB,
  PROTECTION_STATES,
} from "./config/pdfProtector.constants.js";
import { usePdfProtection } from "./hooks/usePdfProtection.js";

const FEATURE_CARDS = [
  {
    icon: EyeOff,
    title: "গোপনীয়তা রাখুন",
    desc: "পরীক্ষার প্রশ্ন বা গুরুত্বপূর্ণ ডকুমেন্ট অনাকাঙ্ক্ষিতভাবে কেউ খুলতে পারবে না।",
  },
  {
    icon: Share2,
    title: "নিরাপদে শেয়ার করুন",
    desc: "WhatsApp, Messenger বা Email-এ পাঠালেও PDF খুলতে password প্রয়োজন হবে। নিরাপত্তার জন্য Password আলাদা মাধ্যমে পাঠান।",
  },
  {
    icon: ShieldCheck,
    title: "অতিরিক্ত সুরক্ষা",
    desc: "ডিভাইস বা ফাইল অন্য কারও হাতে গেলেও document-এর access নিয়ন্ত্রণে রাখুন।",
  },
];

export default function PdfProtect() {
  const {
    state,
    passwordStrength,
    passwordValidation,
    isProcessing,
    canProtect,
    handleFileSelect,
    handleRemoveFile,
    setPassword,
    setConfirmPassword,
    setSignatureAcknowledged,
    handleProtectAndDownload,
    handleDownloadAgain,
    handleReset,
  } = usePdfProtection();

  const isCompleted = state.status === PROTECTION_STATES.COMPLETED;
  const isValidating = state.status === PROTECTION_STATES.VALIDATING;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 w-full font-bengali">
      {/* Hero Section */}
      <div className="bg-glass p-5 sm:p-7 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 text-xs font-bold">
            <ShieldCheck className="size-3.5" />
            Secure
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#900EB0]/10 text-[#900EB0] border border-[#900EB0]/20 text-xs font-bold font-sans">
            <Lock className="size-3.5" />
            AES-256 Protection
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl sm:text-3xl font-bold text-slate-900 tracking-tight font-sans">
            PDF Password Protect
          </h1>
          <p className="text-slate-600 text-xs sm:text-base leading-relaxed">
            গুরুত্বপূর্ণ প্রশ্নপত্র বা PDF-এ password যোগ করে নিরাপদে সংরক্ষণ ও
            শেয়ার করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/75 border border-black/[0.05] text-xs font-semibold text-slate-700">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            PDF server-এ সংরক্ষণ হয় না
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/75 border border-black/[0.05] text-xs font-semibold text-slate-700">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Password সংরক্ষণ হয় না
          </span>
        </div>
      </div>

      {/* 3 Feature Highlight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {FEATURE_CARDS.map((card) => {
          const IconComponent = card.icon;
          return (
            <div
              key={card.title}
              className="bg-glass p-4 sm:p-5 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-2"
            >
              <div className="size-10 rounded-xl bg-[#900EB0]/10 text-[#900EB0] border border-[#900EB0]/15 flex items-center justify-center">
                <IconComponent className="size-5" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-800">
                {card.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Protector Card */}
      <div className="bg-glass p-5 sm:p-7 rounded-2xl border border-black/[0.05] backdrop-blur-md shadow-sm space-y-6">
        {state.error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="size-4 text-rose-600 shrink-0 mt-0.5" />
            <span className="font-semibold">{state.error.message}</span>
          </div>
        )}

        {isCompleted ? (
          <SuccessResult
            outputFileName={state.outputFileName}
            onDownloadAgain={handleDownloadAgain}
            onProtectAnother={handleReset}
          />
        ) : isProcessing ? (
          <EncryptionProgress status={state.status} />
        ) : (
          <>
            {/* Step 1: Select PDF */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="size-7 rounded-lg bg-[#900EB0] text-white font-bold text-xs flex items-center justify-center">
                    ১
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-slate-800">
                    PDF নির্বাচন করুন
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-600">
                  সর্বোচ্চ {MAX_FILE_SIZE_MB.toLocaleString("bn-BD")} MB
                </span>
              </div>

              {state.fileMetadata ? (
                <PdfFilePreview
                  fileMetadata={state.fileMetadata}
                  hasSignatureHint={state.hasSignatureHint}
                  signatureAcknowledged={state.signatureAcknowledged}
                  onToggleSignatureAcknowledged={setSignatureAcknowledged}
                  onReplaceFile={handleFileSelect}
                  onRemoveFile={handleRemoveFile}
                  disabled={isProcessing}
                />
              ) : (
                <PdfUpload
                  onFileSelect={handleFileSelect}
                  disabled={isProcessing}
                  isValidating={isValidating}
                />
              )}
            </div>

            <hr className="border-black/[0.06]" />

            {/* Step 2: Set Password */}
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <span className="size-7 rounded-lg bg-[#900EB0] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  ২
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-800">
                    একটি Password সেট করুন
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    এই password ছাড়া PDF খোলা যাবে না
                  </p>
                </div>
              </div>

              <PasswordForm
                password={state.password}
                confirmPassword={state.confirmPassword}
                onPasswordChange={setPassword}
                onConfirmPasswordChange={setConfirmPassword}
                passwordStrength={passwordStrength}
                passwordValidation={passwordValidation}
                canProtect={canProtect}
                isProcessing={isProcessing}
                onSubmit={handleProtectAndDownload}
                disabled={!state.fileMetadata}
              />
            </div>
          </>
        )}
      </div>

      {/* How It Works */}
      <HowItWorks />

      {/* Privacy & Recovery Notice */}
      <PrivacyNotice />
    </div>
  );
}
