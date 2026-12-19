import { skillGroups } from "@/lib/data";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { SkillConstellation } from "./SkillConstellation";

export function Skills() {
  return (
    <section id="skills" aria-label="Skills" className="section">
      <div className="container-x">
        <SectionHeading
          index="03"
          label="Skills"
          title={
            <>
              A small <span className="serif-accent">universe</span> of tools.
            </>
          }
        />

        <Reveal>
          <SkillConstellation groups={skillGroups} />
        </Reveal>

        <div className="mt-20 grid gap-px overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((g, i) => (
            <Reveal key={g.title} delay={0.05 * i} className="bg-[#08080a] p-7 sm:p-8">
              <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.22em] text-ice">{g.title}</h3>
              <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                {g.items.map((s) => (
                  <li key={s} className="text-[0.98rem] text-white/85">
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
