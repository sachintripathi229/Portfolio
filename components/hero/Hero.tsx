"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import { ArrowDown, Download } from "lucide-react";
import { profile } from "@/lib/data";
import { hasWebGL } from "@/components/particles/capability";
import { HeroFallback } from "./HeroFallback";

const ParticleStage = dynamic(() => import("@/components/particles/ParticleStage"), { ssr: false });

class StageBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type Mode = "pending" | "webgl" | "fallback";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const reduced = useReducedMotionSafe();
  const [mode, setMode] = useState<Mode>("pending");
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Decided after mount so server and client render the same markup.
    const id = requestAnimationFrame(() => setMode(hasWebGL() ? "webgl" : "fallback"));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progress.current = v;
  });

  // Function transforms keep these on the JS path (native scroll timelines mis-measure sticky offsets).
  const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
  const overlayOpacity = useTransform(scrollYProgress, (v) => 1 - clamp01(v / 0.14));
  const overlayY = useTransform(scrollYProgress, (v) => -40 * clamp01(v / 0.14));
  const finalOpacity = useTransform(scrollYProgress, (v) => clamp01((v - 0.8) / 0.1));
  const showFallback = mode === "fallback";

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Introduction"
      className={reduced ? "relative h-[100svh]" : "relative h-[260svh] md:h-[300svh]"}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Particle engine — isolated from the UI, client-only */}
        <div className="absolute inset-0" aria-hidden>
          {mode === "webgl" && (
            <StageBoundary fallback={<HeroFallback />}>
              <ParticleStage
                progress={progress}
                active={active}
                reducedMotion={reduced}
                onReady={() => setReady(true)}
                onError={() => setMode("fallback")}
              />
            </StageBoundary>
          )}
          {showFallback && <HeroFallback />}
          <div className="hero-vignette pointer-events-none absolute inset-0" />
        </div>

        {/* Hero copy */}
        <motion.div
          style={reduced ? undefined : { opacity: overlayOpacity, y: overlayY }}
          className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-10 sm:px-10 sm:pb-16 md:justify-center md:pb-0"
        >
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 2.4, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="eyebrow mb-4 md:mb-5"
            >
              Computer Science Student · SRMIST
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: reduced ? 0 : 2.6, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(3.6rem,13vw,9.5rem)] leading-[0.85] tracking-[-0.04em] text-white"
            >
              <span aria-hidden>{profile.shortName}</span>
              <span className="sr-only">{profile.name}</span>
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="mt-5 text-[0.72rem] font-medium uppercase tracking-[0.2em] text-ice sm:mt-6 sm:text-[0.8rem] sm:tracking-[0.22em]">
                {profile.role}
              </p>
              <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted sm:mt-4 sm:text-lg">{profile.tagline}</p>
              <div className="mt-7 flex flex-wrap gap-3 sm:mt-9">
                <a href="#projects" className="btn-primary">
                  Explore My Work
                </a>
                <a href={profile.resume} download className="btn-ghost">
                  <Download aria-hidden className="h-4 w-4" />
                  Download Resume
                </a>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        {!reduced && (
          <motion.div
            style={{ opacity: overlayOpacity }}
            className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 md:block"
          >
            <motion.a
              href="#about"
              aria-label="Scroll to About section"
              initial={{ opacity: 0 }}
              animate={{ opacity: ready || showFallback ? 1 : 0 }}
              transition={{ delay: 3.4, duration: 1 }}
              className="scroll-indicator"
            >
              <span className="scroll-indicator__track">
                <span className="scroll-indicator__dot" />
              </span>
            </motion.a>
          </motion.div>
        )}

        {/* After the particles form the name */}
        {!reduced && (
          <motion.div
            style={{ opacity: finalOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-10 z-10 flex justify-center"
          >
            <span className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-muted">
              Keep scrolling <ArrowDown aria-hidden className="h-3 w-3" />
            </span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
