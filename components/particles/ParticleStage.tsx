"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { buildParticles, type ParticleData } from "./sampling";
import { particleFragment, particleVertex } from "./shaders";
import { detectTier, dprRange, particleBudget, type Tier } from "./capability";

export type StageProps = {
  /** 0 → 1 scroll progress through the hero; written by the page, read every frame. */
  progress: RefObject<number>;
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
  onError?: () => void;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Particles({ data, progress, reducedMotion }: { data: ParticleData; progress: RefObject<number>; reducedMotion: boolean }) {
  const { size, viewport, gl } = useThree();
  const pointer = useRef({ x: 0, y: 0, nx: 0, ny: 0, strength: 0, last: -10 });
  const eased = useRef({ rotX: 0, rotY: 0, dissolve: 0, form: 0 });

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(data.portrait, 3));
    g.setAttribute("aText", new THREE.BufferAttribute(data.text, 3));
    g.setAttribute("aScatter", new THREE.BufferAttribute(data.scatter, 3));
    g.setAttribute("aData", new THREE.BufferAttribute(data.data, 4));
    // Generous bounds: particles travel far outside the portrait.
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    return g;
  }, [data]);

  const matRef = useRef<THREE.ShaderMaterial>(null);
  // Uniform values are mutated every frame through matRef (never through this memo).
  const initialUniforms = useMemo(
    () => ({
          uTime: { value: 0 },
          uIntro: { value: reducedMotion ? 1 : 0 },
          uDissolve: { value: 0 },
          uForm: { value: 0 },
          uPortraitScale: { value: 3 },
          uPortraitOffset: { value: new THREE.Vector3() },
          uTextScale: { value: 4 },
          uTextOffset: { value: new THREE.Vector3() },
          uRot: { value: new THREE.Vector2() },
          uMouse: { value: new THREE.Vector3(99, 99, 0) },
          uMouseStrength: { value: 0 },
          uSize: { value: 12 },
          uPixelRatio: { value: 1 },
          uMotion: { value: reducedMotion ? 0 : 1 },
          uColor: { value: new THREE.Color("#e9edf3") },
          uAccent: { value: new THREE.Color("#a9c7ff") },
          uOpacity: { value: 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    const mat = matRef.current;
    return () => {
      geometry.dispose();
      mat?.dispose();
    };
  }, [geometry]);

  // Layout: portrait on the right on wide screens, top-centre on narrow screens.
  useEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    const u = mat.uniforms;
    const vw = viewport.width;
    const vh = viewport.height;
    const wide = size.width / size.height > 1.05;
    let pScale: number;
    if (wide) {
      pScale = Math.min(vh * 0.9, (vw * 0.5) / data.portraitAspect);
      u.uPortraitOffset.value.set(vw * 0.2, -vh * 0.04, 0);
    } else {
      pScale = Math.min(vh * 0.5, (vw * 0.95) / data.portraitAspect);
      u.uPortraitOffset.value.set(0, vh * 0.215, 0);
    }
    u.uPortraitScale.value = pScale;
    const tScale = Math.min(vw * (wide ? 0.78 : 0.84), vh * 0.42 * data.textAspect);
    u.uTextScale.value = tScale;
    u.uTextOffset.value.set(0, wide ? 0 : vh * 0.04, 0);

    // Point size from on-screen particle spacing so density looks right at every size.
    const pxPerUnit = size.height / vh;
    const areaPx = pScale * pxPerUnit * (pScale * data.portraitAspect * pxPerUnit) * 0.62;
    const spacing = Math.sqrt(areaPx / data.count);
    u.uSize.value = THREE.MathUtils.clamp(spacing * 1.8, 1.6, 5) * 6;
    u.uPixelRatio.value = gl.getPixelRatio();
  }, [size, viewport, data, gl]);

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.nx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.ny = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.current.last = performance.now();
    };
    const onLeave = () => {
      pointer.current.last = -10;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [reducedMotion]);

  useFrame((state, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const u = mat.uniforms;
    const dt = Math.min(delta, 1 / 20);
    u.uTime.value += dt;
    u.uPixelRatio.value = state.gl.getPixelRatio();
    u.uMotion.value = reducedMotion ? 0 : 1;

    if (reducedMotion) {
      u.uIntro.value = 1;
      u.uDissolve.value = 0;
      u.uForm.value = 0;
      u.uMouseStrength.value = 0;
      u.uRot.value.set(0, 0);
      return;
    }

    // Intro: ~3.6 s from darkness to a fully formed face.
    if (u.uIntro.value < 1) u.uIntro.value = Math.min(1, u.uIntro.value + dt / 3.6);

    const p = progress.current ?? 0;
    const e = eased.current;
    const k = 1 - Math.exp(-dt * 6);
    e.dissolve += (smooth(0.08, 0.5, p) - e.dissolve) * k;
    e.form += (smooth(0.46, 0.84, p) - e.form) * k;
    u.uDissolve.value = e.dissolve;
    u.uForm.value = e.form;

    // Pointer (smoothed) in world space.
    const ptr = pointer.current;
    ptr.x += (ptr.nx - ptr.x) * k;
    ptr.y += (ptr.ny - ptr.y) * k;
    const recent = performance.now() - ptr.last < 2500 ? 1 : 0;
    const formed = Math.max(1 - e.dissolve, e.form);
    ptr.strength += (recent * formed * u.uIntro.value - ptr.strength) * k * 0.6;
    u.uMouse.value.set((ptr.x * state.viewport.width) / 2, (ptr.y * state.viewport.height) / 2, 0);
    u.uMouseStrength.value = ptr.strength;

    // Slow cinematic rotation with pointer parallax.
    const t = u.uTime.value;
    e.rotY += (Math.sin(t * 0.18) * 0.2 + ptr.x * 0.25 - e.rotY) * k * 0.5;
    e.rotX += (Math.sin(t * 0.13) * 0.04 - ptr.y * 0.12 - e.rotX) * k * 0.5;
    u.uRot.value.set(e.rotX, e.rotY);
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        uniforms={initialUniforms}
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function ParticleStage({ progress, active, reducedMotion, onReady, onError }: StageProps) {
  const [tier] = useState<Tier>(() => detectTier());
  const [dpr, setDpr] = useState<number>(() =>
    Math.min(dprRange[tier][1], typeof window !== "undefined" ? window.devicePixelRatio : 1),
  );
  const [data, setData] = useState<ParticleData | null>(null);

  useEffect(() => {
    let cancelled = false;
    buildParticles("/portrait.png", particleBudget[tier], "SACHIN")
      .then((d) => {
        if (cancelled) return;
        setData(d);
        onReady?.();
      })
      .catch(() => {
        if (!cancelled) onError?.();
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier]);

  if (!data) return null;

  return (
    <Canvas
      className="!absolute inset-0"
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 6], fov: 35, near: 0.1, far: 100 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance", stencil: false, depth: false }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError?.();
        });
      }}
      aria-hidden
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(dprRange[tier][1], d + 0.25))}
        flipflops={3}
      />
      <Particles data={data} progress={progress} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
