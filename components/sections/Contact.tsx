import { ArrowUpRight, Mail } from "lucide-react";
import { links, profile } from "@/lib/data";
import { CodeforcesIcon, GitHubIcon, LinkedInIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "./ContactForm";

const channels = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}`, Icon: Mail, external: false },
  { label: "GitHub", value: "sachintripathi229", href: links.github, Icon: GitHubIcon, external: true },
  { label: "LinkedIn", value: "sachin-tripathi", href: links.linkedin, Icon: LinkedInIcon, external: true },
  { label: "Codeforces", value: "championofsrm", href: links.codeforces, Icon: CodeforcesIcon, external: true },
];

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section pb-0">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span className="text-ice">05</span>
            <span aria-hidden className="h-px w-8 bg-white/20" />
            Contact
          </p>
          <h2
            id="contact-title"
            className="font-display text-[clamp(2.6rem,8.5vw,7.5rem)] leading-[0.9] tracking-[-0.04em] text-white"
          >
            LET&apos;S BUILD
            <br />
            SOMETHING <span className="serif-accent normal-case">extraordinary.</span>
          </h2>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20">
          <Reveal>
            <p className="max-w-md text-base leading-relaxed text-muted sm:text-lg">
              Have a project, an opportunity or a question? Send a message — the fastest way to reach me is email.
            </p>
            <ul className="mt-10 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {channels.map(({ label, value, href, Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-4 py-5 transition-colors hover:text-white"
                  >
                    <Icon aria-hidden className="h-5 w-5 text-white/50 transition-colors group-hover:text-ice" />
                    <span className="hidden w-24 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-muted sm:inline">{label}</span>
                    <span className="sr-only sm:hidden">{label}: </span>
                    <span className="min-w-0 flex-1 truncate text-white/85">{value}</span>
                    <ArrowUpRight
                      aria-hidden
                      className="h-4 w-4 text-white/30 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                    />
                    {external && <span className="sr-only">(opens in a new tab)</span>}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="rounded-[28px] border border-white/[0.07] bg-[#0b0b0d] p-6 sm:p-9">
            <ContactForm />
          </Reveal>
        </div>
      </div>

      <footer className="container-x mt-32 flex flex-col items-start justify-between gap-4 border-t border-white/[0.07] py-10 sm:flex-row sm:items-center">
        <p className="font-display tracking-[0.18em] text-white">SACHIN © 2026</p>
        <p className="serif-accent text-lg text-muted">Designed with curiosity.</p>
      </footer>
    </section>
  );
}
