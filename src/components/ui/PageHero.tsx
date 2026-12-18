import type { ReactNode } from "react";
import { Reveal, RiseText } from "./Reveal";
import { Container, SectionLabel } from "./primitives";

type Line = string | { text: string; accent?: boolean };

export function PageHero({
  label,
  title,
  intro,
  aside,
}: {
  label: string;
  title: Line[];
  intro?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pt-[72px]">
      <Container className="grid gap-10 pt-14 pb-16 sm:pt-20 sm:pb-20 lg:grid-cols-12 lg:items-end">
        <div className={aside ? "lg:col-span-7" : "lg:col-span-10"}>
          <Reveal y={10}>
            <SectionLabel>{label}</SectionLabel>
          </Reveal>
          <RiseText
            as="h1"
            immediate
            delay={0.05}
            lines={title}
            className="mt-6 font-display text-[clamp(2.8rem,7vw,6rem)] leading-[0.95] font-medium"
          />
          {intro && (
            <Reveal delay={0.35} y={14}>
              <div className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">{intro}</div>
            </Reveal>
          )}
        </div>
        {aside && (
          <Reveal delay={0.3} className="lg:col-span-5">
            {aside}
          </Reveal>
        )}
      </Container>
      <Container>
        <div className="h-px bg-line" />
      </Container>
    </section>
  );
}
