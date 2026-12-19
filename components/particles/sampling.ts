/**
 * Turns the preprocessed portrait (grayscale + alpha cut-out) and the word
 * "SACHIN" into particle target positions. Runs once on the client.
 */

export type ParticleData = {
  count: number;
  portrait: Float32Array; // xyz, normalised: height = 1, centred
  text: Float32Array; // xyz, normalised: width = 1, centred
  scatter: Float32Array; // xyz on a unit-ish shell
  data: Float32Array; // brightness, rand, rand2, size
  portraitAspect: number;
  textAspect: number;
};

// Small deterministic PRNG so every visit forms the same portrait.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

type Pt = { x: number; y: number; z: number; b: number };

async function samplePortrait(src: string, target: number, rand: () => number) {
  const img = await loadImage(src);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, w, h).data;

  const lum = new Float32Array(w * h);
  const alpha = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    lum[i] = px[i * 4] / 255;
    alpha[i] = px[i * 4 + 3] / 255;
  }

  // Sobel edge magnitude: puts extra particles on eyes, glasses, jaw and hairline
  // so the facial structure reads clearly.
  const weight = new Float32Array(w * h);
  let total = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const a = alpha[i];
      if (a < 0.5) continue;
      const gx =
        -lum[i - w - 1] - 2 * lum[i - 1] - lum[i + w - 1] + lum[i - w + 1] + 2 * lum[i + 1] + lum[i + w + 1];
      const gy =
        -lum[i - w - 1] - 2 * lum[i - w] - lum[i - w + 1] + lum[i + w - 1] + 2 * lum[i + w] + lum[i + w + 1];
      const edge = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.4);
      const l = lum[i];
      // Bright skin carries the identity; edges are weighted by brightness so dark
      // hair and shirt stay a quiet silhouette while eyes, glasses and jaw stay crisp.
      const nx = x / w - 0.5;
      const ny = y / h - 0.4;
      const face = (nx * nx) / 0.09 + (ny * ny) / 0.18 < 1 ? 1.25 : y / h > 0.66 ? 0.7 : 1;
      const wgt = a * face * (0.12 + 0.9 * Math.pow(l, 1.2) + 0.5 * edge * (0.35 + 0.65 * l));
      weight[i] = wgt;
      total += wgt;
    }
  }

  const scale = target / total;
  const pts: Pt[] = [];
  // Approximate face centre in the preprocessed image (normalised coords).
  const cx = 0.5;
  const cy = 0.4;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const wgt = weight[i];
      if (wgt <= 0) continue;
      let p = wgt * scale;
      // Allow more than one particle per pixel on dense devices.
      while (p > 0) {
        if (p >= 1 || rand() < p) {
          const nx = (x + rand()) / w;
          const ny = (y + rand()) / h;
          const l = lum[i];
          // Depth: a soft ellipsoid for the head plus a little relief from luminance.
          const ex = (nx - cx) / 0.3;
          const ey = (ny - cy) / 0.42;
          const bulge = Math.sqrt(Math.max(0, 1 - ex * ex - ey * ey));
          const z = bulge * 0.16 + (l - 0.5) * 0.05 + (rand() - 0.5) * 0.015;
          pts.push({ x: nx, y: ny, z, b: l });
        }
        p -= 1;
      }
    }
  }
  return { pts, aspect: w / h };
}

async function sampleText(word: string, target: number, rand: () => number) {
  const fontFamily =
    getComputedStyle(document.documentElement).getPropertyValue("--font-geist-sans").trim() ||
    "Helvetica, Arial, sans-serif";
  const fontSize = 220;
  const font = `700 ${fontSize}px ${fontFamily}`;
  try {
    await document.fonts.load(font, word);
  } catch {
    /* fall back to whatever is available */
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.font = font;
  const spacing = fontSize * 0.06;
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing}px`;
  const metrics = ctx.measureText(word);
  const w = Math.ceil(metrics.width + fontSize * 0.2);
  const h = Math.ceil(fontSize * 1.15);
  canvas.width = w;
  canvas.height = h;
  ctx.font = font;
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing}px`;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(word, w / 2, h / 2);

  const px = ctx.getImageData(0, 0, w, h).data;
  const filled: number[] = [];
  let minX = w,
    maxX = 0,
    minY = h,
    maxY = 0;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (px[(y * w + x) * 4 + 3] > 128) {
        filled.push(x, y);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const tw = maxX - minX || 1;
  const th = maxY - minY || 1;
  const n = filled.length / 2;
  const out: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i < target; i++) {
    const k = Math.floor(rand() * n) * 2;
    const x = (filled[k] + rand() - minX) / tw - 0.5;
    const y = (filled[k + 1] + rand() - minY) / tw - (th / tw) * 0.5;
    out.push({ x, y: -y, z: (rand() - 0.5) * 0.02 });
  }
  return { pts: out, aspect: tw / th };
}

export async function buildParticles(portraitSrc: string, target: number, word: string): Promise<ParticleData> {
  const rand = mulberry32(229);
  const [{ pts: portraitPts, aspect: portraitAspect }, textResult] = await Promise.all([
    samplePortrait(portraitSrc, target, rand),
    // sampleText runs after portrait sampling consumed some randomness; independent seed keeps it stable.
    sampleText(word, target, mulberry32(512)),
  ]);

  const count = portraitPts.length;
  let textPts = textResult.pts;
  if (textPts.length !== count) {
    const r2 = mulberry32(7);
    textPts = Array.from({ length: count }, () => textResult.pts[Math.floor(r2() * textResult.pts.length)]);
  }

  // Pair particles left-to-right so the dissolve flows across the screen into the word.
  portraitPts.sort((a, b) => a.x - b.x + (rand() - 0.5) * 0.08);
  textPts.sort((a, b) => a.x - b.x);

  const portrait = new Float32Array(count * 3);
  const text = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const data = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const p = portraitPts[i];
    // Normalise: height = 1, centred, y up.
    portrait[i * 3] = (p.x - 0.5) * portraitAspect;
    portrait[i * 3 + 1] = 0.5 - p.y;
    portrait[i * 3 + 2] = p.z;

    const t = textPts[i];
    text[i * 3] = t.x;
    text[i * 3 + 1] = t.y;
    text[i * 3 + 2] = t.z;

    // Random point in a flattened shell — the "deep space" the particles come from.
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const r = 0.55 + Math.pow(rand(), 0.6) * 0.45;
    const s = Math.sqrt(1 - u * u);
    scatter[i * 3] = s * Math.cos(th) * r;
    scatter[i * 3 + 1] = u * r * 0.7;
    scatter[i * 3 + 2] = s * Math.sin(th) * r;

    data[i * 4] = Math.max(0.1, Math.pow(p.b, 1.4)); // contrast curve; floor keeps dark hair as a faint silhouette
    data[i * 4 + 1] = rand();
    data[i * 4 + 2] = rand();
    data[i * 4 + 3] = 0.7 + rand() * 0.6;
  }

  return { count, portrait, text, scatter, data, portraitAspect, textAspect: textResult.aspect };
}
