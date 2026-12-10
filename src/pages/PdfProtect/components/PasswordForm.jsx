import { CheckCircle2, Eye, EyeOff, Info, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { hasUnsupportedUnicodeChars } from "../utils/validatePassword.js";
import PasswordStrength from "./PasswordStrength.jsx";

export default function PasswordForm({
  password,
  confirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
  passwordStrength,
  passwordValidation,
  canProtect,
  isProcessing,
  onSubmit,
  disabled = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordsMatch =
    Boolean(password) &&
    Boolean(confirmPassword) &&
    password === confirmPassword;
  const hasMismatch =
    Boolean(confirmPassword) && password !== confirmPassword;
  const hasUnsupportedChars = hasUnsupportedUnicodeChars(password);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canProtect) onSubmit();
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Password Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="pdf-protect-password"
            className="text-xs font-bold text-slate-700 block"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              id="pdf-protect-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              disabled={disabled || isProcessing}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Password লিখুন"
              className="w-full h-11 pl-9 pr-10 rounded-xl border border-black/[0.08] bg-white/80 text-sm font-sans text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#900EB0]/20 focus:border-[#900EB0] transition disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Password লুকান" : "Password দেখুন"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          <PasswordStrength password={password} strength={passwordStrength} />
          {hasUnsupportedChars && (
            <p className="text-[11px] text-rose-600 font-semibold">
              প্রথম সংস্করণে শুধু ইংরেজি অক্ষর, সংখ্যা ও সাধারণ Symbol ব্যবহার
              করুন।
            </p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="pdf-protect-confirm-password"
            className="text-xs font-bold text-slate-700 block"
          >
            Password নিশ্চিত করুন
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              id="pdf-protect-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              disabled={disabled || isProcessing}
              onChange={(e) => onConfirmPasswordChange(e.target.value)}
              placeholder="আবার Password লিখুন"
              className="w-full h-11 pl-9 pr-10 rounded-xl border border-black/[0.08] bg-white/80 text-sm font-sans text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#900EB0]/20 focus:border-[#900EB0] transition disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Password লুকান" : "Password দেখুন"
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>

          {passwordsMatch && (
            <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 pt-0.5">
              <CheckCircle2 className="size-3.5" />
              <span>Password দুটি মিলেছে</span>
            </p>
          )}
          {hasMismatch && (
            <p className="text-[11px] text-rose-600 font-semibold pt-0.5">
              Password দুটি মিলছে না
            </p>
          )}
          {!hasMismatch &&
            password &&
            confirmPassword &&
            !passwordValidation.valid &&
            passwordValidation.message && (
              <p className="text-[11px] text-rose-600 font-semibold pt-0.5">
                {passwordValidation.message}
              </p>
            )}
        </div>
      </div>

      {/* Password Guidance Box */}
      <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200/70 flex items-start gap-2.5 text-xs">
        <Info className="size-4 text-[#900EB0] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold text-slate-800">ভালো Password ব্যবহার করুন</p>
          <p className="text-slate-600 leading-relaxed">
            সহজে মনে থাকবে কিন্তু অন্যরা অনুমান করতে পারবে না এমন password দিন।
            মোবাইল নম্বর, নাম বা 123456 ব্যবহার না করাই ভালো। (কমপক্ষে ৮ অক্ষর;
            ১২–১৬ অক্ষর উত্তম)
          </p>
        </div>
      </div>

      {/* Protect Action Button */}
      <div className="pt-1 space-y-2 text-center">
        <button
          type="submit"
          disabled={!canProtect || isProcessing}
          className="w-full py-3.5 px-6 rounded-xl text-white text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.99]"
          style={{
            background: "var(--q-header-gradient)",
            boxShadow: "var(--q-print-btn-shadow)",
          }}
        >
          <ShieldCheck className="size-5" />
          <span>PDF সুরক্ষিত করে ডাউনলোড করুন</span>
        </button>
        <p className="text-[11px] font-semibold text-slate-500">
          AES-256 password protection • সম্পূর্ণ ব্রাউজার প্রসেসিং
        </p>
      </div>
    </form>
  );
}
