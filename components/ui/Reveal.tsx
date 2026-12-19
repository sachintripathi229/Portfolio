"use client";

import { motion } from "framer-motion";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import type { ReactNode } from "react";

export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const reduced = useReducedMotionSafe();
  const M = as === "li" ? motion.li : as === "article" ? motion.article : motion.div;
  return (
    <M
      className={className}
      initial={reduced ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  );
}

export function SectionHeading({ index, label, title }: { index: string; label: string; title: ReactNode }) {
  return (
    <Reveal className="mb-14 md:mb-20">
      <p className="eyebrow mb-5 flex items-center gap-3">
        <span className="text-ice">{index}</span>
        <span aria-hidden className="h-px w-8 bg-white/20" />
        {label}
      </p>
      <h2 className="font-display text-[clamp(2.4rem,6vw,4.75rem)] leading-[0.95] tracking-[-0.03em] text-white">
        {title}
      </h2>
    </Reveal>
  );
}
