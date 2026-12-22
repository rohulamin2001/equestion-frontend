import { Slot } from "radix-ui";
import * as React from "react";
import { buttonVariants } from "./button-variants";

import { cn } from "@/lib/utils";

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

import { RippleButton, RippleButtonRipples } from "./ripple-button";

const ModalCancelButton = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <RippleButton
      ref={ref}
      variant="outline"
      hoverScale={1}
      className={cn(
        "px-5 rounded-xl bg-white text-slate-600 border border-slate-200 hover:bg-white hover:text-slate-600 transition-colors font-semibold text-sm h-10 flex items-center justify-center gap-1.5",
        className,
      )}
      {...props}
    >
      {children}
      <RippleButtonRipples color="rgba(0, 0, 0, 0.06)" />
    </RippleButton>
  ),
);
ModalCancelButton.displayName = "ModalCancelButton";

const ModalSubmitButton = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <RippleButton
      ref={ref}
      hoverScale={1}
      className={cn(
        "flex items-center justify-center gap-1.5 px-6 rounded-xl bg-transparent bg-gradient-to-r from-indigo-600 to-violet-600 active:scale-95 text-white font-semibold text-sm h-10 transition-colors border-0 shadow-sm",
        className,
      )}
      {...props}
    >
      {children}
      <RippleButtonRipples color="rgba(255, 255, 255, 0.2)" />
    </RippleButton>
  ),
);
ModalSubmitButton.displayName = "ModalSubmitButton";

export { Button, ModalCancelButton, ModalSubmitButton };
