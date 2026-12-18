import Image from "next/image";
import Link from "next/link";
import { SceneMount } from "@/components/three/SceneMount";
import { FieldFallback, FieldSky } from "@/components/ui/FieldBackdrop";
import { BhagarCard } from "@/components/ui/ProductCards";
import { Reveal, RiseText } from "@/components/ui/Reveal";
import { ArrowLink, ButtonLink, Container, Marquee, RoundStamp, SectionLabel } from "@/components/ui/primitives";
import { ArrowRight, Phone, Pin, Sprig, WhatsApp } from "@/components/icons";
import {
  about,
  bhagar,
  company,
  contact,
  facts,
  processing,
  productsIntro,
  recipes,
  whatsappLink,
  whyMillets,
} from "@/content/site";
import { media } from "@/lib/media";

const highlights = ["Gluten-free", "Fibre & resistant starch", "Alkaline", "Good for the planet"]
  .map((title) => whyMillets.points.find((p) => p.title === title))
  .filter((p): p is (typeof whyMillets.points)[number] => Boolean(p));

function Hero() {
  return (
    <section className="relative overflow-hidden pt-[72px]">
      <div
        aria-hidden
        className="pointer-events-none absolute top-[10%] -right-[6vw] select-none font-deva text-[42vw] leading-none text-kokum/[0.045] lg:top-[2%] lg:text-[30vw]"
      >
        भगर
      </div>

      <Container className="relative grid items-center gap-6 lg:min-h-[calc(100svh-72px)] lg:grid-cols-12">
        <div className="relative z-10 pt-10 lg:col-span-6 lg:pt-0 lg:pb-16">
          <Reveal y={12}>
            <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-line bg-paper/80 px-3.5 py-2 text-kokum">
              <Sprig className="size-4 text-saffron" />
              Since {company.since} · Nashik
            </p>
          </Reveal>
          <RiseText
            as="h1"
            immediate
            delay={0.1}
            lines={["Manufacturer", "& Supplier of", { text: "Premium Bhagar", accent: true }]}
            className="mt-6 font-display text-[clamp(2.9rem,7vw,6.4rem)] leading-[0.94] font-medium text-ink"
          />
          <Reveal delay={0.5} y={16}>
            <p className="mt-6 max-w-md text-lg text-muted sm:text-xl">{company.aliases}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/products">
                Explore our bhagar
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </ButtonLink>
              <ButtonLink
                href={whatsappLink("Hello Magic Millets, I would like to know more about your bhagar.")}
                variant="outline"
              >
                <WhatsApp className="size-4" />
                WhatsApp us
              </ButtonLink>
            </div>
          </Reveal>
        </div>

        <div className="relative lg:col-span-6">
          <SceneMount
            scene="pour"
            className="mx-auto aspect-square w-full max-w-[680px] [mask-image:linear-gradient(to_bottom,transparent,black_20%)] lg:aspect-[5/6]"
            fallback={
              <div className="flex size-full items-center justify-center">
                <Image
                  src={media("bhagar-plate.png")}
                  alt="A plate of bhagar with tomato, paneer and basil"
                  width={617}
                  height={600}
                  preload
                  className="w-4/5 max-w-[480px] drop-shadow-[0_30px_40px_rgb(107_58_28/0.25)]"
                />
              </div>
            }
          />
          <ul
            aria-label="At a glance"
            className="pointer-events-none absolute inset-0 text-[0.8rem] font-semibold text-ink sm:text-sm"
          >
            {[
              { text: "Sortex cleaned", pos: "left-0 top-[18%] sm:left-[3%]" },
              { text: "Organic cultivation", pos: "right-0 top-[30%] sm:right-[1%]" },
              { text: "500g & 30kg packs", pos: "left-[2%] bottom-[8%] sm:left-[8%]" },
            ].map((chip, i) => (
              <li key={chip.text} className={`absolute ${chip.pos}`}>
                <Reveal delay={0.9 + i * 0.15} y={10}>
                  <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/85 px-3.5 py-2 shadow-[0_10px_30px_-18px_rgb(43_26_18/0.5)] backdrop-blur">
                    <span className="size-1.5 rounded-full bg-saffron" aria-hidden />
                    {chip.text}
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

function AboutIntro() {
  return (
    <section className="relative py-24 sm:py-32">
      <Container className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <Reveal className="relative lg:col-span-5">
          <div className="grain-mask relative mx-auto aspect-[8/11] max-w-[420px] overflow-hidden bg-husk">
            <Image
              src={media("about-little-millets.jpg")}
              alt="A clay pot filled with bhagar"
              fill
              sizes="(min-width: 1024px) 420px, 80vw"
              className="object-cover"
            />
          </div>
          <RoundStamp
            id="stamp-home"
            text={`Magic Millets · Since ${company.since} · Nashik · `}
            className="absolute -bottom-6 left-2 sm:left-10 lg:-left-2"
          />
        </Reveal>

        <div className="lg:col-span-7 lg:pt-6">
          <SectionLabel index="01">Magic Millets Pvt. Ltd.</SectionLabel>
          <RiseText
            lines={["“Like a hometown", "neighbor — reliable,", "valued, trustworthy.”"]}
            className="mt-6 font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.02] text-ink"
          />
          <Reveal delay={0.15}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">{about.lead}</p>
          </Reveal>
          <Reveal delay={0.25}>
            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line">
              <div className="bg-paper p-5">
                <dt className="eyebrow text-muted">Since</dt>
                <dd className="mt-2 font-display text-3xl text-kokum">{company.since}</dd>
              </div>
              {facts.map((f) => (
                <div key={f.label} className="bg-paper p-5">
                  <dt className="eyebrow text-muted">{f.label}</dt>
                  <dd className="mt-2 font-display text-lg leading-snug text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
            <ArrowLink href="/about-us" className="mt-9">
              Read our story
            </ArrowLink>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function Products() {
  return (
    <section className="relative bg-husk/60 py-24 sm:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <SectionLabel index="02">Products</SectionLabel>
            <RiseText
              lines={["Five bhagar brands,", { text: "in 500g & 30kg.", accent: true }]}
              className="mt-6 font-display text-[clamp(2.2rem,4.8vw,4.2rem)] leading-[1.02]"
            />
          </div>
          <Reveal className="max-w-md">
            <p className="text-muted">{productsIntro}</p>
            <ArrowLink href="/products" className="mt-5">
              All products &amp; seeds
            </ArrowLink>
          </Reveal>
        </div>

        <ul className="-mx-5 mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 md:grid-cols-6 xl:grid-cols-5">
          {bhagar.map((item, i) => (
            <li
              key={item.slug}
              className="w-[72vw] max-w-[280px] shrink-0 snap-start sm:w-auto sm:max-w-none md:col-span-2 md:nth-4:col-start-2 xl:col-span-1 xl:nth-4:col-start-auto"
            >
              <Reveal delay={i * 0.07} className="h-full">
                <BhagarCard item={item} />
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function WhyBand() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="relative min-h-[640px] sm:min-h-[760px] lg:h-[92svh]">
        <FieldSky />
        <SceneMount scene="field" className="absolute! inset-0" fallback={<FieldFallback />} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-paper"
        />

        <Container className="pointer-events-none relative flex h-full min-h-[640px] items-start pt-16 sm:min-h-[760px] sm:pt-24">
          <Reveal className="pointer-events-auto max-w-xl rounded-[2rem] border border-white/60 bg-paper/80 p-7 shadow-[0_40px_80px_-50px_rgb(43_26_18/0.6)] backdrop-blur-md sm:p-10">
            <SectionLabel index="03">Why Millets</SectionLabel>
            <h2 className="mt-5 font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.02]">{whyMillets.title}</h2>
            <p className="mt-4 text-muted">{whyMillets.intro}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {highlights.map((p) => (
                <li key={p.title} className="flex gap-3 rounded-2xl bg-husk/80 p-3.5">
                  <Sprig className="mt-0.5 size-4 shrink-0 text-saffron" />
                  <span>
                    <span className="block font-semibold text-ink">{p.title}</span>
                    <span className="text-sm text-muted">{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <ArrowLink href="/why-millets" className="mt-7">
              All nine reasons
            </ArrowLink>
          </Reveal>
        </Container>
      </div>
    </section>
  );
}

function Processing() {
  const strip = [...processing, ...processing];
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <SectionLabel index="04">Processing Unit</SectionLabel>
          <RiseText
            lines={["From the silo", { text: "to the pack.", accent: true }]}
            className="mt-6 font-display text-[clamp(2.2rem,4.8vw,4.2rem)] leading-[1.02]"
          />
        </div>
        <Reveal className="max-w-md">
          <p className="text-muted">
            Storage, cleaning, grading and Sortex sorting at our processing unit in Nashik, through to export-ready
            packs.
          </p>
          <ArrowLink href="/processing-unit" className="mt-5">
            Walk through the unit
          </ArrowLink>
        </Reveal>
      </Container>

      <div className="marquee mt-14 overflow-hidden">
        <ul className="marquee-track-slow flex w-max gap-4 pl-4">
          {strip.map((photo, i) => (
            <li
              key={`${photo.file}-${i}`}
              aria-hidden={i >= processing.length || undefined}
              className="relative w-[78vw] max-w-[460px] shrink-0 overflow-hidden rounded-[1.5rem] bg-husk"
            >
              <div className="relative aspect-video">
                <Image
                  src={media(photo.file)}
                  alt={`Magic Millets processing unit: ${photo.caption}`}
                  fill
                  sizes="(min-width: 640px) 460px, 78vw"
                  className="object-cover"
                />
              </div>
              <span className="absolute right-3 bottom-3 rounded-full bg-paper/90 px-3 py-1 text-xs font-semibold text-kokum">
                {String((i % processing.length) + 1).padStart(2, "0")} · {photo.stage}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RecipesTeaser() {
  return (
    <section className="py-24 sm:py-28">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="05">Recipes</SectionLabel>
            <h2 className="mt-6 font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.02]">
              Cook with <span className="italic text-kokum">bhagar</span>
            </h2>
          </div>
          <ArrowLink href="/recipes">See all recipes</ArrowLink>
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {recipes.map((r, i) => (
            <li key={r.slug}>
              <Reveal delay={i * 0.08} className="h-full">
                <Link
                  href={`/recipes#${r.slug}`}
                  className="group flex h-full flex-col rounded-[1.75rem] border border-line bg-paper p-7 transition-colors duration-300 hover:border-kokum/30 hover:bg-husk/50"
                >
                  <span className="eyebrow text-saffron">
                    {r.time} · {r.serves}
                  </span>
                  <span className="mt-4 font-display text-[1.7rem] leading-tight text-ink group-hover:text-kokum">
                    {r.name}
                  </span>
                  <span className="mt-3 text-muted">{r.note}</span>
                  <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-semibold text-kokum">
                    Read recipe <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function ContactCta() {
  return (
    <section className="pb-24 sm:pb-32">
      <Container>
        <Reveal className="relative overflow-hidden rounded-[2.5rem] bg-kokum px-7 py-14 text-paper sm:px-14 sm:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-8 -bottom-20 select-none font-deva text-[14rem] leading-none text-paper/[0.07] sm:text-[20rem]"
          >
            भगर
          </div>
          <div className="relative grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-saffron">Trade &amp; home enquiries</p>
              <h2 className="mt-5 font-display text-[clamp(2.3rem,5vw,4.4rem)] leading-[1.0]">
                Order by the pack, <span className="italic text-[#ffd79a]">or by the tonne.</span>
              </h2>
              <p className="mt-6 max-w-xl text-paper/80">
                Bhagar in 500g and 30kg packs, and millet seeds, for resale or for your own kitchen. Tell us what you
                need and we will get back to you.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <ButtonLink href="/enquiry" variant="light">
                  Send an enquiry <ArrowRight className="size-4" />
                </ButtonLink>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full border border-paper/30 px-6 py-3.5 font-semibold transition-colors hover:bg-paper/10"
                >
                  <WhatsApp className="size-4" /> WhatsApp
                </a>
              </div>
            </div>
            <div className="space-y-5 lg:col-span-5 lg:pt-10">
              <a
                href={contact.phoneHref}
                className="flex items-center gap-4 rounded-2xl bg-paper/10 p-5 transition-colors hover:bg-paper/15"
              >
                <Phone className="size-5 text-saffron" />
                <span>
                  <span className="block text-sm text-paper/70">Call</span>
                  <span className="font-display text-2xl">{contact.phoneDisplay}</span>
                </span>
              </a>
              <a
                href={contact.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 rounded-2xl bg-paper/10 p-5 transition-colors hover:bg-paper/15"
              >
                <Pin className="mt-1 size-5 shrink-0 text-saffron" />
                <span className="text-paper/90">
                  {contact.address.slice(1).map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              </a>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee
        items={bhagar.map((b) => b.name)}
        className="border-y border-kokum/10 bg-kokum py-5 text-paper sm:py-7"
      />
      <AboutIntro />
      <Products />
      <WhyBand />
      <Processing />
      <RecipesTeaser />
      <ContactCta />
    </>
  );
}
