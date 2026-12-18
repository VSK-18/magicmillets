"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Fades and lifts its children into place the first time they scroll into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

type Line = string | { text: string; accent?: boolean };

/**
 * A headline whose words rise out of a mask, line by line. On first load when
 * `immediate` is set, otherwise as it scrolls into view.
 */
export function RiseText({
  lines,
  as: Tag = "h2",
  className,
  immediate = false,
  delay = 0,
}: {
  lines: Line[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  immediate?: boolean;
  delay?: number;
}) {
  let wordIndex = 0;
  const label = lines.map((l) => (typeof l === "string" ? l : l.text)).join(" ");

  return (
    <Tag className={className} aria-label={label}>
      {lines.map((line, li) => {
        const text = typeof line === "string" ? line : line.text;
        const accent = typeof line !== "string" && line.accent;
        return (
          <span key={li} aria-hidden className="block">
            {text.split(" ").map((word, wi) => {
              const i = wordIndex++;
              const motionProps = immediate
                ? { animate: { y: "0%" } }
                : { whileInView: { y: "0%" }, viewport: { once: true, margin: "0px 0px -8% 0px" } };
              return (
                <span key={wi} className="-mb-[0.1em] inline-block overflow-hidden pb-[0.16em] align-bottom">
                  <motion.span
                    className={`inline-block ${accent ? "italic text-kokum" : ""}`}
                    initial={{ y: "105%" }}
                    {...motionProps}
                    transition={{ duration: 1, delay: delay + i * 0.06, ease }}
                  >
                    {word}
                    {wi < text.split(" ").length - 1 ? " " : ""}
                  </motion.span>
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
