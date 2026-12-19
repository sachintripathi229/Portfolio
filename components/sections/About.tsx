import { about } from "@/lib/data";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { ParticleOrb } from "./ParticleOrb";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="container-x">
        <div id="about-title">
          <SectionHeading
            index="01"
            label="About"
            title={
              <>
                Curious by default.
                <br />
                <span className="serif-accent">Precise</span> by practice.
              </>
            }
          />
        </div>

        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <Reveal>
              <p className="text-[clamp(1.35rem,2.4vw,1.85rem)] leading-snug tracking-[-0.01em] text-white">
                {about.intro}
              </p>
            </Reveal>
            {about.body.map((p, i) => (
              <Reveal key={i} delay={0.08 * (i + 1)}>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{p}</p>
              </Reveal>
            ))}

            <Reveal delay={0.2}>
              <ul className="mt-10 flex flex-wrap gap-2" aria-label="Interests">
                {about.interests.map((i) => (
                  <li key={i} className="chip">
                    {i}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.26}>
              <dl className="mt-14 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-8">
                {about.facts.map((f) => (
                  <div key={f.label} className="flex flex-col-reverse">
                    <dt className="mt-2 text-xs uppercase tracking-[0.16em] text-muted">{f.label}</dt>
                    <dd className="font-display text-[clamp(1.9rem,4vw,3rem)] leading-none tracking-[-0.03em] text-white">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="relative mx-auto aspect-square w-full max-w-[480px]">
            <div className="surface-ring absolute inset-0 rounded-full" aria-hidden />
            <ParticleOrb />
            <p className="hover-only absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[0.65rem] uppercase tracking-[0.3em] text-white/30">
              Move your cursor
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
