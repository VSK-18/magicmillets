import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, RiseText } from "@/components/ui/Reveal";
import { ArrowLink, Container, RoundStamp, SectionLabel } from "@/components/ui/primitives";
import { about, company } from "@/content/site";
import { media } from "@/lib/media";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Since 1959, Magic Millets Pvt. Ltd. has manufactured and supplied millet, also known as Millet, Samo or Moriyo, from Nashik.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        label="About Us"
        title={["Magic Millets", { text: "Pvt. Ltd.", accent: true }]}
        intro={<p>{about.lead}</p>}
        aside={
          <div className="relative mx-auto max-w-[340px] lg:ml-auto">
            <div className="grain-mask relative aspect-[600/860] overflow-hidden bg-husk">
              <Image
                src={media("about-magic-millets.png")}
                alt="Cooking with Magic Millets"
                fill
                preload
                sizes="340px"
                className="object-cover object-top"
              />
            </div>
            <RoundStamp
              id="stamp-about"
              text={`Since ${company.since} · Ancient to Urban · `}
              className="absolute -bottom-4 -left-6"
            />
          </div>
        }
      />

      <section className="py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <SectionLabel index="01">How we work</SectionLabel>
              <RiseText
                lines={[`“${about.quote}”`]}
                className="mt-6 font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.05] text-kokum"
              />
            </div>
          </div>
          <div className="space-y-8 text-lg leading-relaxed text-ink/85 lg:col-span-7">
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <p
                  className={
                    i === 0
                      ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.85] first-letter:text-kokum"
                      : ""
                  }
                >
                  {p}
                </p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-husk/60 py-24 sm:py-28">
        <Container>
          <SectionLabel index="02">What we stand for</SectionLabel>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((v, i) => (
              <li key={v.title}>
                <Reveal delay={i * 0.08} className="flex h-full flex-col rounded-[1.75rem] bg-paper p-7">
                  <span className="font-display text-5xl text-saffron">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-6 font-display text-2xl leading-tight">{v.title}</h3>
                  <p className="mt-3 text-muted">{v.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-24">
        <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="max-w-xl font-display text-3xl sm:text-4xl">
            See where the grain is cleaned, graded and packed.
          </h2>
          <div className="flex flex-wrap gap-6">
            <ArrowLink href="/processing-unit">Processing unit</ArrowLink>
            <ArrowLink href="/products">Our products</ArrowLink>
          </div>
        </Container>
      </section>
    </>
  );
}
