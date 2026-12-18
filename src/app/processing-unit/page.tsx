import type { Metadata } from "next";
import { ProcessGallery } from "@/components/processing/ProcessGallery";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowLink, Container } from "@/components/ui/primitives";
import { Pin } from "@/components/icons";
import { contact, processing } from "@/content/site";

export const metadata: Metadata = {
  title: "Processing Unit",
  description:
    "Inside the Magic Millets processing unit in Nashik: heavy stock capacity, primary cleaning, dust-free and touch-free processing, grading, Sortex cleaning and export-ready packing.",
};

const stages = [...new Set(processing.map((p) => p.stage))];

export default function ProcessingPage() {
  return (
    <>
      <PageHero
        label="Processing Unit"
        title={["From the silo", { text: "to the pack.", accent: true }]}
        intro={
          <p>
            A look inside our processing unit in Nashik: storage, cleaning, grading, Sortex sorting and export-ready
            packing.
          </p>
        }
        aside={
          <ul className="flex flex-wrap gap-2 lg:justify-end">
            {stages.map((stage) => (
              <li
                key={stage}
                className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold text-kokum"
              >
                {stage}
              </li>
            ))}
          </ul>
        }
      />

      <section aria-label="Photos of the processing unit" className="py-16 lg:py-0">
        <ProcessGallery />
      </section>

      <section className="py-24 sm:py-28">
        <Container>
          <Reveal className="grid gap-8 rounded-[2rem] bg-husk/70 p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="eyebrow text-kokum">Blissful Location</p>
              <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.05]">
                Dhakambe, on the edge of Nashik.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <address className="flex gap-3 text-lg not-italic">
                <Pin className="mt-1.5 size-5 shrink-0 text-kokum" />
                <span>
                  {contact.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              </address>
              <div className="mt-6 flex flex-wrap gap-6">
                <ArrowLink href={contact.mapLink}>Open in Google Maps</ArrowLink>
                <ArrowLink href="/contact-us">Contact us</ArrowLink>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
