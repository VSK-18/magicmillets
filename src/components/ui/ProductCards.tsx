import Image from "next/image";
import { enquiryHref, packSizes, type Bhagar } from "@/content/site";
import { media } from "@/lib/media";
import { ArrowLink } from "./primitives";

export function BhagarCard({ item, priority = false }: { item: Bhagar; priority?: boolean }) {
  return (
    <article
      className="group relative flex h-full flex-col rounded-[1.75rem] p-5 pb-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
      style={{ backgroundColor: item.tint }}
    >
      <div
        className="relative mx-auto aspect-[460/600] w-full max-w-[220px] [perspective:900px]"
        style={{ backgroundColor: item.tint }}
      >
        <div
          aria-hidden
          className="absolute inset-x-6 bottom-1 h-6 rounded-[50%] bg-ink/25 blur-xl transition-all duration-700 group-hover:inset-x-10 group-hover:bg-ink/15"
        />
        <Image
          src={media(item.image)}
          alt={`${item.name}, 500g pack`}
          fill
          sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 60vw"
          loading={priority ? "eager" : "lazy"}
          className="object-contain mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateY(-10deg)_rotateX(4deg)_translateY(-6px)]"
        />
      </div>
      <h3 className="mt-5 font-display text-[1.45rem] leading-tight" style={{ color: item.ink }}>
        {item.name}
      </h3>
      <p className="mt-1 text-sm text-muted">{packSizes}</p>
      <ArrowLink href={enquiryHref(item.name)} className="mt-auto pt-5 text-sm">
        Make enquiry
      </ArrowLink>
    </article>
  );
}
