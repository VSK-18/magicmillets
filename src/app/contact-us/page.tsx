import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/primitives";
import { Mail, Phone, Pin, WhatsApp } from "@/components/icons";
import { contact, whatsappLink } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Magic Millets Pvt. Ltd., 101/1/1, 18 Meter Road, Dhakambe, Nashik, Maharashtra 422001. Call or WhatsApp +91 97620 65000.",
};

const cards = [
  { icon: Phone, label: "Call", value: contact.phoneDisplay, href: contact.phoneHref },
  { icon: WhatsApp, label: "WhatsApp", value: contact.phoneDisplay, href: whatsappLink() },
  { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        label="Contact Us"
        title={["Talk to", { text: "Magic Millets.", accent: true }]}
        intro={<p>Call, WhatsApp or write to us about bhagar and millet seeds, for resale or for your own kitchen.</p>}
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            {cards.map(({ icon: Icon, label, value, href }) => (
              <Reveal key={label}>
                <a
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center gap-5 rounded-[1.5rem] border border-line bg-paper p-5 transition-colors hover:border-kokum/30 hover:bg-husk/40"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-kokum text-paper">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="eyebrow block text-muted">{label}</span>
                    <span className="mt-1 block font-display text-xl break-words text-ink group-hover:text-kokum">
                      {value}
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}
            <Reveal>
              <div className="rounded-[1.5rem] bg-husk/70 p-6">
                <p className="eyebrow flex items-center gap-2 text-muted">
                  <Pin className="size-4 text-kokum" /> Address
                </p>
                <address className="mt-3 text-lg leading-relaxed not-italic">
                  {contact.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <p className="mt-4 text-sm text-muted">GST No: {contact.gst}</p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="rounded-[2rem] border border-line bg-paper p-6 sm:p-10">
              <h2 className="font-display text-3xl sm:text-4xl">Write to us</h2>
              <p className="mt-2 mb-8 text-muted">Your message opens in WhatsApp or your email app, ready to send.</p>
              <ContactForm />
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="pb-24">
        <Container>
          <Reveal>
            <div className="overflow-hidden rounded-[2rem] border border-line bg-husk">
              <iframe
                src={contact.mapEmbed}
                title="Magic Millets Pvt. Ltd. on Google Maps"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-[420px] w-full border-0 sm:h-[480px]"
                allowFullScreen
              />
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
