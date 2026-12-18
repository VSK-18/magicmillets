import type { Metadata } from "next";
import Image from "next/image";
import { SceneMount } from "@/components/three/SceneMount";
import { FieldFallback, FieldSky } from "@/components/ui/FieldBackdrop";
import { Reveal, RiseText } from "@/components/ui/Reveal";
import { ArrowLink, Container, SectionLabel } from "@/components/ui/primitives";
import { whyMillets } from "@/content/site";
import { media } from "@/lib/media";

export const metadata: Metadata = {
  title: "Why Millets",
  description:
    "Why little millets: gluten-free Nutri-Cereals, rich in fibre and micro nutrients, alkaline, good for farmers and good for the planet.",
};

export default function WhyMilletsPage() {
  const [first, ...rest] = whyMillets.points;
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="relative h-[88svh] min-h-[600px]">
          <FieldSky />
          <SceneMount scene="field" lookAtY={2.5} className="absolute! inset-0" fallback={<FieldFallback />} />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-paper"
          />
          <Container className="pointer-events-none relative pt-[120px] sm:pt-[150px]">
            <Reveal y={10}>
              <SectionLabel>Why Millets</SectionLabel>
            </Reveal>
            <RiseText
              as="h1"
              immediate
              delay={0.05}
              lines={["Why Little", { text: "Millets?", accent: true }]}
              className="mt-6 font-display text-[clamp(3rem,8vw,7rem)] leading-[0.92] font-medium"
            />
          </Container>
        </div>
      </section>

      <section className="relative pb-20">
        <Container className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="font-display text-[clamp(1.5rem,2.6vw,2.2rem)] leading-snug text-ink">{whyMillets.intro}</p>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-[1.75rem] bg-kokum p-7 text-paper">
              <p className="eyebrow text-saffron">01 · {first.title}</p>
              <p className="mt-3 text-lg leading-relaxed text-paper/90">{first.text}</p>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="pb-24 sm:pb-32">
        <Container>
          <SectionLabel>{whyMillets.uniquenessTitle}</SectionLabel>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[2rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {rest.map((p, i) => (
              <li key={p.title} className="bg-paper">
                <Reveal delay={(i % 4) * 0.06} className="flex h-full flex-col p-7 sm:p-8">
                  <span className="font-display text-4xl text-saffron">{String(i + 2).padStart(2, "0")}</span>
                  <h2 className="mt-8 font-display text-2xl leading-tight">{p.title}</h2>
                  <p className="mt-3 text-muted">{p.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-husk/60 py-24 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="grain-mask relative mx-auto aspect-[8/11] max-w-[380px] overflow-hidden">
              <Image
                src={media("about-little-millets.jpg")}
                alt="A clay pot filled with little millet"
                fill
                sizes="380px"
                className="object-cover"
              />
            </div>
          </Reveal>
          <div className="lg:col-span-7">
            <SectionLabel>On the plate</SectionLabel>
            <RiseText
              lines={["Little millet,", { text: "packed as bhagar.", accent: true }]}
              className="mt-6 font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.02]"
            />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-xl text-lg text-muted">
                Little Millet are taking their position on the plate by choice. Our five bhagar brands bring it to
                kitchens in 500g packs, and to traders in 30kg bags.
              </p>
              <div className="mt-8 flex flex-wrap gap-6">
                <ArrowLink href="/products">See our bhagar</ArrowLink>
                <ArrowLink href="/recipes">Cook with it</ArrowLink>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
