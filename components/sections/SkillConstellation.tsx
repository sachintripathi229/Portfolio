"use client";

import { useEffect, useRef, useState } from "react";
import type { SkillGroup } from "@/lib/data";

const SHORT: Record<string, string> = {
  "Data Structures & Algorithms": "DSA",
  "Operating Systems": "OS",
  "Computer Networks": "Networks",
};

type Node = { label: string; groups: number[]; bx: number; by: number; x: number; y: number; seed: number };

/**
 * Interactive skill constellation (Canvas 2D). Purely visual — the same skills are
 * listed as accessible text next to it. Hover a star or a category to light up a cluster.
 */
export function SkillConstellation({ groups }: { groups: SkillGroup[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const focusRef = useRef<number | null>(null);
  const drawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    focusRef.current = focus;
    // With reduced motion there is no loop, so repaint on change.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(() => drawRef.current?.());
    }
  }, [focus]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Build unique nodes; a skill in several groups (e.g. JavaScript) is one star linked to both.
    const nodes: Node[] = [];
    const byLabel = new Map<string, Node>();
    groups.forEach((g, gi) =>
      g.items.forEach((label) => {
        const existing = byLabel.get(label);
        if (existing) existing.groups.push(gi);
        else {
          const n: Node = { label, groups: [gi], bx: 0, by: 0, x: 0, y: 0, seed: Math.random() * 100 };
          nodes.push(n);
          byLabel.set(label, n);
        }
      }),
    );
    const hubs = groups.map(() => ({ x: 0, y: 0 }));

    let w = 0,
      h = 0;
    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const compact = w < 640;
      // Wide: hubs on an ellipse. Compact: a 2-column grid so clusters never overlap.
      groups.forEach((_, gi) => {
        if (compact) {
          hubs[gi].x = w * 0.5;
          hubs[gi].y = h * ((gi + 0.5) / groups.length);
        } else {
          const a = (gi / groups.length) * Math.PI * 2 - Math.PI / 2 + 0.3;
          hubs[gi].x = w / 2 + Math.cos(a) * w * 0.32;
          hubs[gi].y = h / 2 + Math.sin(a) * h * 0.32;
        }
      });
      const placed = new Map<string, number>();
      groups.forEach((g, gi) => {
        g.items.forEach((label, k) => {
          const n = byLabel.get(label)!;
          if (n.groups[0] !== gi) return; // positioned by its first group
          const count = g.items.length;
          let ang = (k / Math.max(count, 1)) * Math.PI * 2 + gi;
          if (compact) {
            // Alternate sides and keep away from the vertical so titles stay clear.
            const right = k % 2 === 0;
            const perSide = Math.ceil(count / 2);
            const idx = Math.floor(k / 2);
            const spread = perSide > 1 ? -0.9 + (1.8 * idx) / (perSide - 1) : 0;
            ang = right ? spread : Math.PI - spread;
          }
          const rad = (compact ? 44 : 70) + (k % 2) * (compact ? 16 : 26);
          n.bx = hubs[gi].x + Math.cos(ang) * rad * (compact ? 1.7 : 1);
          n.by = hubs[gi].y + Math.sin(ang) * rad * (compact ? 0.5 : 0.8);
          placed.set(label, 1);
        });
      });
      // Shared stars sit between their hubs.
      nodes.forEach((n) => {
        if (n.groups.length > 1) {
          n.bx = n.groups.reduce((s, gi) => s + hubs[gi].x, 0) / n.groups.length;
          n.by = n.groups.reduce((s, gi) => s + hubs[gi].y, 0) / n.groups.length;
          if (compact) n.bx += w * 0.18;
        }
      });
    };
    layout();
    const ro = new ResizeObserver(() => {
      layout();
      if (reduced) requestAnimationFrame(() => drawRef.current?.());
    });
    ro.observe(canvas);

    let hoverGroup: number | null = null;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      let best: Node | null = null;
      let bd = 40 * 40;
      for (const n of nodes) {
        const d = (n.x - mx) ** 2 + (n.y - my) ** 2;
        if (d < bd) {
          bd = d;
          best = n;
        }
      }
      let hub: number | null = null;
      hubs.forEach((hb, gi) => {
        if ((hb.x - mx) ** 2 + (hb.y - my) ** 2 < 50 * 50) hub = gi;
      });
      hoverGroup = best ? best.groups[0] : hub;
      canvas.style.cursor = hoverGroup !== null ? "pointer" : "default";
    };
    const onLeave = () => (hoverGroup = null);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let visible = false;
    let t = 0;
    let last = performance.now();
    const fontSans = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-sans") || "sans-serif";
    const fontMono = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono") || "monospace";
    const glow: number[] = groups.map(() => 0);

    const draw = () => {
      const now = performance.now();
      t += Math.min((now - last) / 1000, 0.05);
      last = now;
      const active = focusRef.current ?? hoverGroup;
      groups.forEach((_, gi) => {
        const target = active === null ? 0.55 : active === gi ? 1 : 0.18;
        glow[gi] += (target - glow[gi]) * (reduced ? 1 : 0.12);
      });

      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        const amp = reduced ? 0 : 4;
        n.x = n.bx + Math.sin(t * 0.6 + n.seed) * amp;
        n.y = n.by + Math.cos(t * 0.5 + n.seed * 1.3) * amp;
      }

      // links
      for (const n of nodes) {
        for (const gi of n.groups) {
          const hb = hubs[gi];
          ctx.strokeStyle = `rgba(169,199,255,${0.08 + glow[gi] * 0.35})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(hb.x, hb.y);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
      }
      // hubs
      groups.forEach((g, gi) => {
        const hb = hubs[gi];
        const gl = glow[gi];
        ctx.fillStyle = `rgba(169,199,255,${0.3 + gl * 0.7})`;
        ctx.beginPath();
        ctx.arc(hb.x, hb.y, 2.5 + gl * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = `500 10px ${fontMono}`;
        ctx.fillStyle = `rgba(153,153,153,${0.35 + gl * 0.65})`;
        const stacked = w < 640;
        ctx.textAlign = "center";
        ctx.fillText(g.title.toUpperCase(), hb.x, hb.y - (stacked ? 46 : 12));
      });
      // stars + labels
      for (const n of nodes) {
        const gl = Math.max(...n.groups.map((gi) => glow[gi]));
        const tw = reduced ? 1 : 0.8 + 0.2 * Math.sin(t * 2 + n.seed * 5);
        ctx.fillStyle = `rgba(255,255,255,${(0.35 + gl * 0.65) * tw})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.6 + gl * 1.4, 0, Math.PI * 2);
        ctx.fill();
        if (gl > 0.5) {
          ctx.fillStyle = `rgba(169,199,255,${(gl - 0.5) * 0.35})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        const compact = w < 640;
        const text = compact ? (SHORT[n.label] ?? n.label) : n.label;
        ctx.font = `${compact ? 11 : 13}px ${fontSans}`;
        const leftSide = compact && n.x < w * 0.5 - 4;
        ctx.textAlign = leftSide ? "right" : "left";
        ctx.fillStyle = `rgba(255,255,255,${0.3 + gl * 0.7})`;
        ctx.fillText(text, n.x + (leftSide ? -8 : 8), n.y + 4);
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);
    // Reduced motion: no loop — paint once, then repaint on interaction or resize.
    drawRef.current = draw;
    const redraw = () => reduced && requestAnimationFrame(draw);
    canvas.addEventListener("pointermove", redraw);
    canvas.addEventListener("pointerleave", redraw);
    if (reduced) {
      // Glow eases toward its target over a few frames; settle it in one go.
      for (let i = 0; i < 30; i++) draw();
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      drawRef.current = null;
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointermove", redraw);
      canvas.removeEventListener("pointerleave", redraw);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [groups]);

  return (
    <div>
      <div className="relative h-[760px] w-full sm:h-[520px]">
        <canvas ref={canvasRef} className="h-full w-full touch-pan-y" aria-hidden />
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Highlight a skill category">
        {groups.map((g, gi) => (
          <button
            key={g.title}
            type="button"
            aria-pressed={focus === gi}
            onClick={() => setFocus((f) => (f === gi ? null : gi))}
            onMouseEnter={() => setFocus(gi)}
            onMouseLeave={() => setFocus(null)}
            className={`chip chip-sm transition-colors ${focus === gi ? "!border-ice/60 !text-white" : ""}`}
          >
            {g.title}
          </button>
        ))}
      </div>
    </div>
  );
}
