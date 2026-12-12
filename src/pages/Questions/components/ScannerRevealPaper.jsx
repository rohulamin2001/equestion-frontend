import { motion, useReducedMotion } from "motion/react";

const SCAN_EASE = [0.22, 1, 0.36, 1];

/**
 * Wraps a sample question paper container on a pure white sheet and reveals its
 * contents top-to-bottom in lockstep with a glowing optical scanner beam.
 */
export default function ScannerRevealPaper({
  children,
  animate = false,
  delay = 0,
  duration = 1.45,
  className = "",
}) {
  const reduce = useReducedMotion();
  const shouldAnimate = Boolean(animate) && !reduce;

  return (
    <div className={`relative overflow-hidden bg-white ${className}`}>
      {!shouldAnimate ? (
        <div className="flex-1 flex flex-col justify-between h-full">
          {children}
        </div>
      ) : (
        <>
          <motion.div
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration, delay, ease: SCAN_EASE }}
            className="flex-1 flex flex-col justify-between h-full will-change-[clip-path]"
          >
            {children}
          </motion.div>

          {/* Optical purple scan line sweeping top-to-bottom */}
          <motion.div
            aria-hidden="true"
            initial={{ top: "0%", opacity: 0 }}
            animate={{
              top: ["0%", "100%"],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              top: { duration, delay, ease: SCAN_EASE },
              opacity: {
                duration,
                delay,
                times: [0, 0.08, 0.9, 1],
                ease: "linear",
              },
            }}
            className="pointer-events-none absolute inset-x-0 z-20"
          >
            <div
              className="pointer-events-none absolute -top-9 inset-x-0 h-9"
              style={{
                background:
                  "linear-gradient(to top, rgba(144, 14, 176, 0.14), rgba(176, 16, 202, 0.04), transparent)",
              }}
            />
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-purple-600 to-transparent shadow-[0_0_14px_2px_rgba(144,14,176,0.75)]" />
          </motion.div>
        </>
      )}
    </div>
  );
}
