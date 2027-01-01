"use client";

import { ArrowUp } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import { useHasScrolledAway } from "@/lib/active-section";

export function ScrollToTop({ className }: { className: string }) {
  const visible = useHasScrolledAway();
  const hidden = { opacity: 0, scaleY: useReducedMotion() ? 1 : 0 };

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          key="scroll-to-top"
          className="origin-bottom-right"
          initial={hidden}
          animate={{ opacity: 1, scaleY: 1 }}
          exit={hidden}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <button
            type="button"
            aria-label="Scroll to top"
            onClick={() => window.scrollTo({ top: 0 })}
            className={className}
          >
            <ArrowUp className="size-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
