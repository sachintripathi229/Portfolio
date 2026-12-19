"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type PointerEvent } from "react";
import { ArrowUpRight, Lock } from "lucide-react";
import type { Project } from "@/lib/data";
import { GitHubIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { RingsVisual, SplitVisual } from "./ProjectVisuals";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const flip = index % 2 === 1;

  // Subtle 3D tilt + moving reflection, written straight to CSS variables (no re-render).
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = panelRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = panelRef.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };

  return (
    <Reveal as="article" className="project grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={flip ? "lg:order-2" : ""} style={{ perspective: "1200px" }}>
        <div
          ref={panelRef}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          className="tilt-panel group relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0d0d0f]"
          style={{ "--accent": project.accent } as CSSProperties}
        >
          <div className="relative aspect-[16/10] w-full">
            {project.visual.type === "screenshot" ? (
              <div className="absolute inset-0 grid place-items-center p-6 sm:p-10">
                <div className="relative w-full overflow-hidden rounded-xl border border-white/10 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
                  <Image
                    src={project.visual.src}
                    alt={project.visual.alt}
                    width={project.visual.width}
                    height={project.visual.height}
                    sizes="(min-width: 1024px) 560px, 92vw"
                    className="h-auto w-full"
                  />
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 p-6 sm:p-10">
                {project.visual.variant === "split" ? (
                  <SplitVisual accent={project.accent} />
                ) : (
                  <RingsVisual accent={project.accent} />
                )}
              </div>
            )}
            <div aria-hidden className="tilt-glare pointer-events-none absolute inset-0" />
          </div>
          <p className="border-t border-white/[0.06] px-6 py-3 font-mono text-[0.68rem] tracking-wide text-white/40">
            {project.visual.caption}
          </p>
        </div>
      </div>

      <div className={flip ? "lg:order-1" : ""}>
        <p className="eyebrow mb-4 flex items-center gap-3">
          <span style={{ color: project.accent }}>{String(index + 1).padStart(2, "0")}</span>
          <span aria-hidden className="h-px w-6 bg-white/20" />
          {project.kind}
        </p>
        <h3 className="font-display text-[clamp(2.6rem,6vw,4.5rem)] leading-[0.9] tracking-[-0.035em] text-white">
          {project.name}
        </h3>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{project.description}</p>

        <ul className="mt-7 space-y-2.5" aria-label={`${project.name} features`}>
          {project.features.map((f) => (
            <li key={f} className="flex gap-3 text-[0.95rem] text-white/80">
              <span aria-hidden className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full" style={{ background: project.accent }} />
              {f}
            </li>
          ))}
        </ul>

        <ul className="mt-7 flex flex-wrap gap-2" aria-label={`${project.name} technology stack`}>
          {project.stack.map((s) => (
            <li key={s} className="chip chip-sm">
              {s}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {project.repo ? (
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <GitHubIcon className="h-4 w-4" />
              View on GitHub
              <ArrowUpRight aria-hidden className="h-4 w-4 opacity-60" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-white/40">
              <Lock aria-hidden className="h-3.5 w-3.5" />
              {project.repoNote}
            </span>
          )}
          {project.live && (
            <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Live demo <ArrowUpRight aria-hidden className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </Reveal>
  );
}
