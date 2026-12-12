import { motion, useReducedMotion } from "motion/react";

const SCAN_EASE = "linear";

/**
 * Wraps a sample question paper container on a pure white sheet and reveals its
 * contents top-to-bottom in lockstep with a glowing optical scanner beam.
 */
export default function ScannerRevealPaper({
  children,
  animate = false,
  delay = 0,
  duration = 3,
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

          {/* Optical purple scan line matching OMRSection */}
          <motion.div
            aria-hidden="true"
            initial={{ top: "0%", opacity: 1 }}
            animate={{
              top: ["0%", "100%"],
              opacity: [1, 1, 0],
            }}
            transition={{
              top: { duration, delay, ease: SCAN_EASE },
              opacity: {
                duration,
                delay,
                times: [0, 0.94, 1],
                ease: "linear",
              },
            }}
            className="pointer-events-none absolute inset-x-1.5 h-0.5 z-20 bg-gradient-to-r from-transparent via-purple-600 to-transparent shadow-[0_0_12px_rgba(144,14,176,0.75)]"
          />
        </>
      )}
    </div>
  );
}
