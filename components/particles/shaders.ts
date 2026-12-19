export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uIntro;      // 0 → 1 : particles assemble from darkness into the portrait
uniform float uDissolve;   // 0 → 1 : portrait dissolves into a drifting cloud
uniform float uForm;       // 0 → 1 : cloud condenses into the word
uniform float uPortraitScale;
uniform vec3  uPortraitOffset;
uniform float uTextScale;
uniform vec3  uTextOffset;
uniform vec2  uRot;        // portrait rotation (x, y) in radians
uniform vec3  uMouse;      // pointer in world space (z = 0 plane)
uniform float uMouseStrength;
uniform float uSize;
uniform float uPixelRatio;
uniform float uMotion;     // 0 when prefers-reduced-motion

attribute vec3 aText;
attribute vec3 aScatter;
attribute vec4 aData;      // brightness, rand, rand2, size

varying float vBright;
varying float vAccent;
varying float vAlpha;

float easeOutCubic(float t) { return 1.0 - pow(1.0 - t, 3.0); }
float easeInOutCubic(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

vec3 rotateXY(vec3 p, vec2 r) {
  float cy = cos(r.y), sy = sin(r.y);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  float cx = cos(r.x), sx = sin(r.x);
  return vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
}

// Cheap smooth flow field (sum of sines) — enough for organic drift without a noise texture.
vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.7 + t * 0.9) + sin(p.z * 2.3 - t * 0.6),
    sin(p.z * 1.9 + t * 0.7) + sin(p.x * 1.3 + t * 0.5),
    sin(p.x * 2.1 - t * 0.8) + sin(p.y * 1.1 + t * 0.4)
  ) * 0.5;
}

void main() {
  float bright = aData.x;
  float r1 = aData.y;
  float r2 = aData.z;
  float t = uTime * uMotion;

  // --- portrait target (scaled, rotated, positioned)
  vec3 portrait = rotateXY(position * uPortraitScale, uRot) + uPortraitOffset;
  // breathing shimmer on the face
  portrait += flow(position * 6.0 + r1 * 10.0, t * 0.8) * 0.004 * uPortraitScale;

  // --- intro: from deep space into the portrait, staggered per particle
  float delay = r1 * 0.5 + (1.0 - bright) * 0.12;
  float ti = clamp((uIntro * 1.12 - delay) / 0.5, 0.0, 1.0);
  float ei = easeOutCubic(ti);
  vec3 start = aScatter * vec3(9.0, 6.0, 6.0) + vec3(0.0, 0.0, -6.0);
  vec3 swirl = flow(aScatter * 3.0, t + r2 * 6.0) * (1.0 - ei) * 1.2;
  vec3 pos = mix(start + swirl, portrait, ei);

  // --- dissolve: face breaks apart and drifts across the screen
  float td = clamp((uDissolve - r1 * 0.45) / 0.55, 0.0, 1.0);
  float ed = easeInOutCubic(td);
  vec3 cloud = aScatter * vec3(3.6, 1.9, 2.2) + flow(aScatter * 2.0 + r2, t * 0.6) * 0.35;
  cloud.x += (r2 - 0.45) * 0.9 * ed;
  pos = mix(pos, cloud, ed);

  // --- form: the cloud condenses into the word
  vec3 textPos = aText * uTextScale + uTextOffset;
  textPos += flow(aText * 20.0 + r1 * 4.0, t) * 0.006;
  float tf = clamp((uForm - (1.0 - r1) * 0.35) / 0.65, 0.0, 1.0);
  float ef = easeInOutCubic(tf);
  pos = mix(pos, textPos, ef);

  // --- pointer: gentle repulsion with a lift towards the camera
  vec2 toP = pos.xy - uMouse.xy;
  float dist2 = dot(toP, toP);
  float push = exp(-dist2 * 5.0) * uMouseStrength;
  pos.xy += normalize(toP + 1e-5) * push * 0.22;
  pos.z += push * 0.35;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float shimmer = 0.82 + 0.18 * sin(t * (1.2 + r2 * 2.6) + r1 * 60.0);
  float formed = max(1.0 - ed, ef);
  float b = mix(bright, 0.9, ef);
  vBright = b * mix(1.0, shimmer, uMotion);
  vAccent = step(0.9, r2) * 0.8 + ed * (1.0 - ef) * 0.45;
  // dim particles fade during travel; the word is calmer than the face
  vAlpha = mix(0.0, 1.0, smoothstep(0.0, 0.25, ti)) * mix(0.8 + 0.2 * formed, 0.85, ef);

  float size = uSize * aData.w * (0.55 + 0.75 * b) * mix(1.0, 0.8, ef);
  gl_PointSize = size * uPixelRatio / -mv.z;
}
`;

export const particleFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uOpacity;

varying float vBright;
varying float vAccent;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  // sharp core + soft halo: a restrained, shader-side bloom
  float core = smoothstep(0.22, 0.0, d);
  float halo = exp(-d * d * 16.0) * 0.55;
  float a = (core + halo) * vBright * vAlpha * uOpacity * 1.45;
  vec3 col = mix(uColor, uAccent, clamp(vAccent, 0.0, 1.0));
  gl_FragColor = vec4(col * (0.75 + 0.5 * core), a);
}
`;
