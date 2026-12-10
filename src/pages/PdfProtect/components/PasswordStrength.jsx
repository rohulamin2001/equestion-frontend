export default function PasswordStrength({ password, strength }) {
  if (!password) return null;

  const colorMap = {
    weak: {
      bar: "bg-rose-500",
      text: "text-rose-600",
    },
    medium: {
      bar: "bg-amber-500",
      text: "text-amber-600",
    },
    strong: {
      bar: "bg-emerald-500",
      text: "text-emerald-600",
    },
    "very-strong": {
      bar: "bg-[#900EB0]",
      text: "text-[#900EB0]",
    },
  };

  const theme = colorMap[strength?.level] || colorMap.weak;
  const activeSegments = strength?.segments || 1;

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">Password-এর শক্তি:</span>
        <span className={`font-bold ${theme.text}`}>
          {strength?.labelBn || "দুর্বল"}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              step <= activeSegments ? theme.bar : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      {strength?.warningText && (
        <p className="text-[11px] text-amber-700 font-medium">
          {strength.warningText}
        </p>
      )}
    </div>
  );
}
