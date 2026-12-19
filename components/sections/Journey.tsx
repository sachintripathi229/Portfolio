import { GraduationCap, Hammer, School, Sparkles, Target } from "lucide-react";
import { journey, type JourneyItem } from "@/lib/data";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";

const icons: Record<JourneyItem["icon"], typeof School> = {
  school: School,
  grad: GraduationCap,
  build: Hammer,
  target: Target,
  now: Sparkles,
};

export function Journey() {
  return (
    <section id="journey" aria-label="Education and journey" className="section">
      <div className="container-x">
        <SectionHeading
          index="04"
          label="Education & journey"
          title={
            <>
              Learning in <span className="serif-accent">public</span>.
            </>
          }
        />

        <ol className="relative mx-auto max-w-3xl">
          <span aria-hidden className="timeline-line absolute bottom-2 left-[19px] top-2 w-px md:left-1/2" />
          {journey.map((item, i) => {
            const Icon = icons[item.icon];
            const right = i % 2 === 1;
            return (
              <Reveal
                as="li"
                key={`${item.title}-${i}`}
                className="relative mb-12 grid grid-cols-[40px_1fr] gap-5 last:mb-0 md:grid-cols-2 md:gap-14"
              >
                <span
                  aria-hidden
                  className="z-10 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-[#0b0b0d] text-ice md:absolute md:left-1/2 md:-translate-x-1/2"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className={`md:col-span-1 ${right ? "md:col-start-2" : "md:col-start-1 md:text-right"}`}>
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.24em] text-muted">{item.stage}</p>
                  <h3 className="mt-2 text-xl font-medium tracking-[-0.01em] text-white sm:text-2xl">{item.title}</h3>
                  {item.place && <p className="mt-1 text-sm text-ice/80">{item.place}</p>}
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{item.detail}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
