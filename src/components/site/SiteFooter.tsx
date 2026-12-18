import Image from "next/image";
import Link from "next/link";
import { bhagar, company, contact, enquiryHref, nav, whatsappLink } from "@/content/site";
import { media } from "@/lib/media";
import { Mail, Phone, Pin, Sprig, WhatsApp } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-husk text-ink">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -bottom-24 select-none font-deva text-[16rem] leading-none text-kokum/[0.05] sm:text-[22rem]"
      >
        भगर
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pt-20 pb-10 sm:px-8">
        <div className="flex flex-col gap-10 border-b border-line pb-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <Image
              src={media("Magic-Millets-Logo.png")}
              alt="Magic Millets"
              width={300}
              height={118}
              className="h-14 w-auto"
            />
            <p className="mt-6 font-display text-4xl leading-[1.05] text-kokum sm:text-5xl">{company.strapline}</p>
            <p className="mt-4 max-w-md text-muted">
              Manufacturer &amp; supplier of premium bhagar since {company.since}. {company.aliases}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-kokum px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-kokum-deep"
            >
              <WhatsApp className="size-4" /> WhatsApp us
            </a>
            <Link
              href="/enquiry"
              className="inline-flex items-center gap-2 rounded-full border border-kokum/30 px-5 py-3 text-sm font-semibold text-kokum transition-colors hover:bg-kokum hover:text-paper"
            >
              Send an enquiry
            </Link>
          </div>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h2 className="eyebrow text-muted">Explore</h2>
            <ul className="mt-5 space-y-2.5">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-kokum">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow text-muted">Our bhagar</h2>
            <ul className="mt-5 space-y-2.5">
              {bhagar.map((b) => (
                <li key={b.slug}>
                  <Link href={enquiryHref(b.name)} className="transition-colors hover:text-kokum">
                    {b.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/products#seeds" className="transition-colors hover:text-kokum">
                  Millet seeds
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="eyebrow text-muted">Visit</h2>
            <address className="mt-5 flex gap-3 not-italic leading-relaxed">
              <Pin className="mt-1 size-4 shrink-0 text-kokum" />
              <a href={contact.mapLink} target="_blank" rel="noopener noreferrer" className="hover:text-kokum">
                {contact.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </a>
            </address>
            <p className="mt-4 text-sm text-muted">GST No: {contact.gst}</p>
          </div>
          <div>
            <h2 className="eyebrow text-muted">Talk to us</h2>
            <ul className="mt-5 space-y-3">
              <li>
                <a href={contact.phoneHref} className="flex items-center gap-3 hover:text-kokum">
                  <Phone className="size-4 text-kokum" /> {contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:text-kokum"
                >
                  <WhatsApp className="size-4 text-kokum" /> WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`} className="flex items-center gap-3 break-all hover:text-kokum">
                  <Mail className="size-4 shrink-0 text-kokum" /> {contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <Sprig className="size-4 text-grain" />
            {company.legalName} · Since {company.since}
          </p>
          <p>Nashik, Maharashtra, India</p>
        </div>
      </div>
    </footer>
  );
}
