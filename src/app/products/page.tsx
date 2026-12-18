import type { Metadata } from "next";
import { SeedSelector } from "@/components/products/SeedSelector";
import { PageHero } from "@/components/ui/PageHero";
import { BhagarCard } from "@/components/ui/ProductCards";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink, Container, SectionLabel } from "@/components/ui/primitives";
import { WhatsApp } from "@/components/icons";
import { bhagar, facts, productsIntro, whatsappLink } from "@/content/site";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Saras, Murphy, VIP, Shree Astha and Namo Shraddha bhagar in 500g and 30kg packs, plus little, kodo, foxtail and barnyard millet seeds.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHero
        label="Products"
        title={["Premium bhagar", { text: "& millet seeds.", accent: true }]}
        intro={<p>{productsIntro}</p>}
        aside={
          <dl className="overflow-hidden rounded-3xl border border-line bg-paper">
            {facts.map((f) => (
              <div
                key={f.label}
                className="flex items-baseline justify-between gap-6 border-b border-line px-6 py-5 last:border-b-0"
              >
                <dt className="eyebrow text-muted">{f.label}</dt>
                <dd className="text-right font-display text-lg text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <section id="bhagar" className="scroll-mt-24 py-20 sm:py-28">
        <Container>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionLabel index="01">Bhagar</SectionLabel>
              <h2 className="mt-5 font-display text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.02]">
                Five brands of <span className="italic text-kokum">little millet</span>
              </h2>
            </div>
            <p className="max-w-sm text-muted">Every brand is available in 500g and 30kg packs.</p>
          </div>
          <ul className="mt-12 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-6 xl:grid-cols-5">
            {bhagar.map((item, i) => (
              <li key={item.slug} className="md:col-span-2 md:nth-4:col-start-2 xl:col-span-1 xl:nth-4:col-start-auto">
                <Reveal delay={i * 0.06} className="h-full">
                  <BhagarCard item={item} priority={i < 2} />
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="seeds" className="scroll-mt-24 bg-husk/60 py-20 sm:py-28">
        <Container>
          <div className="max-w-2xl">
            <SectionLabel index="02">Millet seeds</SectionLabel>
            <h2 className="mt-5 font-display text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.02]">
              Four seeds, <span className="italic text-kokum">one tray.</span>
            </h2>
            <p className="mt-4 text-muted">
              Little, Kodo, Foxtail and Barnyard millet seeds. Pick one to toss the tray.
            </p>
          </div>
          <div className="mt-12">
            <SeedSelector />
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-24">
        <Container>
          <Reveal className="flex flex-col items-start justify-between gap-8 rounded-[2rem] border border-line bg-paper p-8 sm:flex-row sm:items-center sm:p-12">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl">Buying by the tonne?</h2>
              <p className="mt-2 max-w-lg text-muted">
                Tell us the product, quantity and whether it is for resale or personal use.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/enquiry">Make an enquiry</ButtonLink>
              <ButtonLink href={whatsappLink()} variant="outline">
                <WhatsApp className="size-4" /> WhatsApp
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
