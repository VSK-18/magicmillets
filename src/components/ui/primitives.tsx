import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Sprig } from "@/components/icons";

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline" | "light";
  external?: boolean;
  className?: string;
};

const variants = {
  primary: "bg-kokum text-paper shadow-[0_14px_30px_-16px_rgb(109_10_49/0.9)] hover:bg-kokum-deep",
  outline: "border border-kokum/25 text-kokum hover:border-kokum hover:bg-kokum hover:text-paper",
  light: "bg-paper text-kokum hover:bg-husk",
};

export function ButtonLink({ href, children, variant = "primary", external, className = "" }: ButtonProps) {
  const cls = `group inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-[0.95rem] font-semibold transition-all duration-300 ${variants[variant]} ${className}`;
  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        className={cls}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function ArrowLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const cls = `group inline-flex items-center gap-2 font-semibold text-kokum ${className}`;
  const inner = (
    <>
      <span className="border-b border-kokum/30 pb-0.5 transition-colors group-hover:border-kokum">{children}</span>
      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
    </>
  );
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/** Numbered section label, e.g. "02 — Our bhagar". */
export function SectionLabel({
  index,
  children,
  className = "",
}: {
  index?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={`eyebrow flex items-center gap-3 text-kokum ${className}`}>
      {index ? (
        <span className="font-display text-sm tracking-normal text-saffron">{index}</span>
      ) : (
        <Sprig className="size-4 text-saffron" />
      )}
      <span className="h-px w-8 bg-kokum/30" aria-hidden />
      {children}
    </p>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

/** A slow, endless band of words; pauses on hover and stops for reduced motion. */
export function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center">
          <span className="px-6 font-display text-3xl whitespace-nowrap italic sm:px-10 sm:text-5xl">{item}</span>
          <Sprig className="size-6 shrink-0 text-saffron sm:size-8" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`marquee overflow-hidden ${className}`}>
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/**
 * Circular text that turns slowly: a stamp on the sack. `id` must be unique
 * across routes, because hidden routes stay in the DOM.
 */
export function RoundStamp({ id, text, className = "" }: { id: string; text: string; className?: string }) {
  return (
    <div className={`relative size-32 ${className}`} aria-hidden>
      <svg viewBox="0 0 120 120" className="size-full motion-safe:animate-[spin_28s_linear_infinite]">
        <defs>
          <path id={id} d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text className="fill-kokum font-sans text-[10.5px] font-semibold tracking-[0.28em] uppercase">
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-saffron text-paper">
        <Sprig className="size-7" />
      </div>
    </div>
  );
}
