import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { forwardRef } from "react";

const SIZE_CLASSES = {
  sm: "h-8 pl-2.5 pr-8 text-xs",
  md: "h-10 pl-3.5 pr-9 text-xs sm:text-sm",
  lg: "h-11 pl-3.5 pr-9 text-sm",
};

const ICON_PADDING_CLASSES = {
  sm: "pl-8",
  md: "pl-9",
  lg: "pl-10",
};

const VARIANT_CLASSES = {
  default:
    "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-purple-100 disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-100",
  translucent:
    "border border-white/25 bg-white/15 hover:bg-white/25 text-white focus:border-white/50 focus:ring-2 focus:ring-white/20 disabled:opacity-60 [&>option]:bg-white [&>option]:text-slate-800",
};

const CHEVRON_VARIANT_CLASSES = {
  default: "text-slate-400",
  translucent: "text-white/80",
};

/**
 * Shared styled native `<select>` modeled on SyllabusManagement's fast,
 * zero-portal, mobile-friendly dropdown design (no blur/focus-lock overhead).
 */
export const NativeSelect = forwardRef(function NativeSelect(
  {
    size = "md",
    variant = "default",
    leadingIcon: LeadingIcon = null,
    wrapperClassName,
    className,
    iconClassName,
    children,
    ...props
  },
  ref,
) {
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const variantCls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;
  const chevronColorCls =
    CHEVRON_VARIANT_CLASSES[variant] || CHEVRON_VARIANT_CLASSES.default;
  const leadingPadCls = LeadingIcon
    ? ICON_PADDING_CLASSES[size] || ICON_PADDING_CLASSES.md
    : "";

  return (
    <div className={cn("relative w-full", wrapperClassName)}>
      {LeadingIcon && (
        <LeadingIcon
          className={cn(
            "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 shrink-0",
            iconClassName,
          )}
        />
      )}
      <select
        ref={ref}
        className={cn(
          "w-full rounded-xl font-normal appearance-none cursor-pointer transition-colors focus:outline-none disabled:cursor-not-allowed",
          sizeCls,
          variantCls,
          leadingPadCls,
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className={cn(
          "pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 shrink-0",
          size === "sm" ? "size-3.5" : "size-4",
          chevronColorCls,
        )}
      />
    </div>
  );
});
