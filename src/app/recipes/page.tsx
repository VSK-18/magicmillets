import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowLink, Container } from "@/components/ui/primitives";
import { Sprig } from "@/components/icons";
import { recipes } from "@/content/site";
import { media } from "@/lib/media";

export const metadata: Metadata = {
  title: "Recipes",
  description: "Traditional ways to cook bhagar: Upvasachi Bhagar, Bhagar Kheer and a tomato & paneer bhagar bowl.",
};

export default function RecipesPage() {
  return (
    <>
      <PageHero
        label="Recipes"
        title={["Cook with", { text: "bhagar.", accent: true }]}
        intro={<p>Three ways to cook bhagar at home, from the fasting-day classic to a slow, sweet kheer.</p>}
        aside={
          <nav aria-label="Recipes on this page">
            <ol className="space-y-2">
              {recipes.map((r, i) => (
                <li key={r.slug}>
                  <a
                    href={`#${r.slug}`}
                    className="group flex items-baseline gap-4 rounded-2xl border border-line bg-paper px-5 py-4 transition-colors hover:border-kokum/30"
                  >
                    <span className="font-display text-saffron">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-xl group-hover:text-kokum">{r.name}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        }
      />

      <div className="py-12 sm:py-20">
        {recipes.map((r, i) => (
          <article key={r.slug} id={r.slug} className="scroll-mt-24 py-12 sm:py-16">
            <Container className="grid gap-10 lg:grid-cols-12">
              <Reveal className={`lg:col-span-5 ${i % 2 === 1 ? "lg:order-2 lg:col-start-8" : ""}`}>
                <div className="lg:sticky lg:top-28">
                  {r.image ? (
                    <div className="grain-mask relative mx-auto aspect-[8/10] max-w-[420px] overflow-hidden bg-husk">
                      <Image src={media(r.image)} alt={r.name} fill sizes="420px" className="object-cover" />
                    </div>
                  ) : (
                    <div className="grain-mask relative mx-auto flex aspect-[8/10] max-w-[420px] items-center justify-center overflow-hidden bg-gradient-to-b from-husk to-straw">
                      <span aria-hidden className="font-deva text-[9rem] leading-none text-kokum/15">
                        खीर
                      </span>
                      <Sprig className="absolute bottom-[18%] size-10 text-saffron" />
                    </div>
                  )}
                </div>
              </Reveal>

              <div className={`lg:col-span-7 ${i % 2 === 1 ? "lg:order-1 lg:col-start-1" : ""}`}>
                <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-2 text-saffron">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px w-6 bg-saffron/40" aria-hidden />
                  <span>{r.serves}</span>
                  <span aria-hidden>·</span>
                  <span>{r.time}</span>
                  {r.fasting && (
                    <span className="rounded-full bg-leaf/10 px-2.5 py-1 tracking-[0.12em] text-leaf">
                      Fasting-friendly
                    </span>
                  )}
                </p>
                <h2 className="mt-5 font-display text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1.02]">{r.name}</h2>
                <p className="mt-4 max-w-xl text-lg text-muted">{r.note}</p>

                <div className="mt-10 grid gap-10 md:grid-cols-5">
                  <div className="md:col-span-2">
                    <h3 className="eyebrow text-kokum">Ingredients</h3>
                    <ul className="mt-4 space-y-2.5">
                      {r.ingredients.map((item) => (
                        <li key={item} className="flex gap-3 border-b border-line pb-2.5">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-grain" aria-hidden />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="md:col-span-3">
                    <h3 className="eyebrow text-kokum">Method</h3>
                    <ol className="mt-4 space-y-5">
                      {r.method.map((step, s) => (
                        <li key={s} className="flex gap-4">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-kokum font-display text-sm text-paper">
                            {s + 1}
                          </span>
                          <span className="pt-1 leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </Container>
          </article>
        ))}
      </div>

      <section className="pb-24">
        <Container className="flex flex-col gap-6 border-t border-line pt-12 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-3xl">Every recipe starts with good bhagar.</h2>
          <ArrowLink href="/products">Choose your bhagar</ArrowLink>
        </Container>
      </section>
    </>
  );
}
