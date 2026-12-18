import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm, EnquiryFormWithProduct } from "@/components/forms/EnquiryForm";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/primitives";
import { Phone, WhatsApp } from "@/components/icons";
import { contact, packSizes, whatsappLink } from "@/content/site";

export const metadata: Metadata = {
  title: "Make an Enquiry",
  description: "Enquire about Magic Millets bhagar and millet seeds: product, quantity in tonnes and purpose.",
};

export default function EnquiryPage() {
  return (
    <>
      <PageHero
        label="Enquiry"
        title={["Make an", { text: "enquiry.", accent: true }]}
        intro={
          <p>Tell us the product, the quantity and what it is for. We will get back to you on WhatsApp or email.</p>
        }
      />
      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="rounded-[2rem] border border-line bg-paper p-6 sm:p-10 lg:col-span-8">
            <Suspense fallback={<EnquiryForm />}>
              <EnquiryFormWithProduct />
            </Suspense>
          </div>
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-[1.5rem] bg-husk/70 p-6">
              <p className="eyebrow text-kokum">Bhagar</p>
              <p className="mt-2 text-lg">{packSizes}</p>
            </div>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-[1.5rem] border border-line bg-paper p-5 transition-colors hover:border-kokum/30"
            >
              <WhatsApp className="size-5 text-kokum" />
              <span>
                <span className="eyebrow block text-muted">Prefer to chat?</span>
                <span className="font-display text-xl">{contact.phoneDisplay}</span>
              </span>
            </a>
            <a
              href={contact.phoneHref}
              className="flex items-center gap-4 rounded-[1.5rem] border border-line bg-paper p-5 transition-colors hover:border-kokum/30"
            >
              <Phone className="size-5 text-kokum" />
              <span>
                <span className="eyebrow block text-muted">Call</span>
                <span className="font-display text-xl">{contact.phoneDisplay}</span>
              </span>
            </a>
          </aside>
        </Container>
      </section>
    </>
  );
}
