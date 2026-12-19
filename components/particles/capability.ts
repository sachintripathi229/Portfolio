export type Tier = "low" | "mid" | "high";

export function detectTier(): Tier {
  if (typeof window === "undefined") return "mid";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  if (coarse || small || cores <= 2 || memory <= 2) return "low";
  if (cores <= 4 || memory <= 4) return "mid";
  return "high";
}

export const particleBudget: Record<Tier, number> = {
  low: 11000,
  mid: 22000,
  high: 36000,
};

export const dprRange: Record<Tier, [number, number]> = {
  low: [1, 1.5],
  mid: [1, 1.5],
  high: [1, 1.75],
};

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const ok = !!gl;
    // Release the probe context immediately.
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}
