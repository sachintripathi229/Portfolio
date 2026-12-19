/* eslint-disable @next/next/no-img-element */

/** Static portrait used when WebGL is unavailable or the particle engine fails. */
export function HeroFallback() {
  return (
    <div className="absolute inset-0 flex items-start justify-center pt-[6svh] md:items-center md:justify-end md:pt-0 md:pr-[6vw]">
      <img
        src="/portrait.png"
        alt="Portrait of Sachin Tripathi"
        width={400}
        height={402}
        className="hero-fallback-img h-[46svh] w-auto md:h-[82svh]"
      />
    </div>
  );
}
