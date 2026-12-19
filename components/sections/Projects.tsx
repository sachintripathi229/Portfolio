import { projects, links } from "@/lib/data";
import { SectionHeading, Reveal } from "@/components/ui/Reveal";
import { ProjectCard } from "./ProjectCard";
import { ArrowUpRight } from "lucide-react";

// Merge512 leads: it is public and has a real screenshot.
const ORDER = ["merge512", "splitmint", "perfect-day"];

export function Projects() {
  return (
    <section id="projects" aria-label="Projects" className="section">
      <div className="container-x">
        <SectionHeading
          index="02"
          label="Selected work"
          title={
            <>
              Things I&apos;ve <span className="serif-accent">built</span>.
            </>
          }
        />
        <div className="space-y-28 md:space-y-40">
          {[...projects].sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug)).map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
        </div>
        <Reveal className="mt-28 flex justify-center">
          <a href={links.github} target="_blank" rel="noopener noreferrer" className="link-underline text-sm text-muted">
            More on GitHub <ArrowUpRight aria-hidden className="ml-1 inline h-4 w-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
