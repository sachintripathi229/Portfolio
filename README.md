# SACHIN — Particle Identity Portfolio
**Live:** [sachintripathi229-portfolio.vercel.app](https://sachintripathi229-portfolio.vercel.app)

## 📫 Connect with me
- LinkedIn: [sachin-tripathi](https://www.linkedin.com/in/sachin-tripathi-485884366)
- Email: sachintripathi229@gmail.com
- Codeforces: [championofsrm](https://codeforces.com/profile/championofsrm)

![Preview](public/og.png)

A cinematic one-page portfolio for Sachin Tripathi. Thousands of GPU particles assemble into a portrait sampled from a real photograph. As you scroll, the portrait dissolves and the particles re-form into the name **SACHIN**.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production check:

```bash
npm run lint
npx tsc --noEmit
npm run build && npm start
```

Requires Node.js 20.9 or newer.

## Environment variables (all optional)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | A form endpoint that accepts JSON POST (for example a Formspree form URL `https://formspree.io/f/xxxx`). If set, the contact form sends messages there and shows success only after a 2xx response. If unset, the form opens the visitor's email app with the message pre-filled. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used for Open Graph images, such as `https://sachin.dev`. On Vercel this falls back to the production domain automatically. |

Copy `.env.example` to `.env.local` to set them locally.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com choose **Add New → Project** and import the repository. The framework preset is detected as Next.js, so the defaults work.
3. Optionally add the environment variables above under **Settings → Environment Variables**.
4. Deploy. Later pushes to `main` redeploy automatically.

CLI alternative: `npm i -g vercel && vercel --prod`.

## Structure

```
app/
  layout.tsx            fonts, metadata, Open Graph
  page.tsx              composes the sections (server component)
  globals.css           Tailwind v4 theme, utilities, component styles
  icon.svg              favicon
components/
  particles/            the isolated particle engine (client-only)
    ParticleStage.tsx   R3F canvas, uniforms, scroll + pointer + layout
    shaders.ts          GLSL vertex/fragment shaders
    sampling.ts         portrait + text sampling into particle buffers
    capability.ts       device tiers, particle budgets, WebGL check
  hero/                 Hero (scroll choreography) + static fallback
  sections/             About, Projects, Skills, Journey, Contact
  ui/                   Navbar, Reveal, brand icons
lib/
  data.ts               every personal fact on the site, with its source
  useReducedMotionSafe.ts
public/
  portrait.png          preprocessed portrait (grayscale + alpha cut-out)
  merge512-screenshot.webp, og.png, Sachin_Tripathi_Resume.pdf
```

## How the particle portrait works

- `public/portrait.png` was made from the GitHub profile photo: the white background was removed by flood fill, local contrast was boosted (CLAHE), and the result was saved as a grayscale image with alpha.
- In the browser, `sampling.ts` reads the pixels and places particles by weighted sampling. Brightness and Sobel edges set the weights, so eyes, glasses and jawline get extra density. Depth comes from a head-shaped ellipsoid plus luminance relief.
- The word SACHIN is drawn to an offscreen canvas and sampled to the same particle count. Particles are paired left to right, so the dissolve flows across the screen.
- One `THREE.Points` draw call: the vertex shader blends intro → portrait → cloud → text, applies pointer repulsion and rotation, and the fragment shader adds a soft halo in place of a post-processing bloom pass.
- Particle budget by device tier: 11k on phones and low-end devices, 22k mid-range, 36k high-end. Pixel ratio is capped and lowered automatically by drei's `PerformanceMonitor`. The render loop stops when the hero is off-screen.
- Fallbacks: with `prefers-reduced-motion`, the static portrait is shown without motion. Without WebGL, or if the context is lost, a dotted static portrait is shown.

## Editing content

All text facts live in `lib/data.ts`. To add a project, append to `projects`. A real screenshot goes in `public/`, otherwise use an abstract visual that is labelled as one.
