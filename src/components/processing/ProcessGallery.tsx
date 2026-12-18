"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { processing } from "@/content/site";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/hooks";
import { media } from "@/lib/media";

/**
 * The eleven photos of the processing unit. On large screens the page scrolls
 * them sideways past a pinned frame; on phones and for reduced motion they
 * simply stack.
 */
export function ProcessGallery() {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [distance, setDistance] = useState(0);
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduced = usePrefersReducedMotion();
  const pinned = wide && !reduced;

  useEffect(() => {
    const el = track.current;
    if (!el || !pinned) return;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const progress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div ref={section} className="relative" style={pinned ? { height: `calc(100svh + ${distance}px)` } : undefined}>
      <div className={pinned ? "sticky top-0 flex h-svh flex-col justify-center overflow-hidden" : ""}>
        <motion.ol
          ref={track}
          style={pinned ? { x } : undefined}
          className={pinned ? "flex w-max gap-6 px-[8vw]" : "mx-auto grid max-w-7xl gap-10 px-5 sm:grid-cols-2 sm:px-8"}
        >
          {processing.map((photo, i) => (
            <li key={photo.file} className={pinned ? "w-[58vw] max-w-[920px] shrink-0" : ""}>
              <figure>
                <div className="relative aspect-video overflow-hidden rounded-[1.75rem] bg-husk shadow-[0_40px_80px_-60px_rgb(43_26_18/0.7)]">
                  <Image
                    src={media(photo.file)}
                    alt={`Magic Millets processing unit: ${photo.caption}`}
                    fill
                    sizes={pinned ? "58vw" : "(min-width: 640px) 45vw, 92vw"}
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-5 flex items-baseline gap-4">
                  <span className="font-display text-3xl text-saffron tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="eyebrow block text-muted">{photo.stage}</span>
                    <span className="mt-1 block font-display text-2xl text-ink">{photo.caption}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </motion.ol>

        {pinned && (
          <div className="mx-[8vw] mt-10 h-px bg-line" aria-hidden>
            <motion.div className="h-px bg-kokum" style={{ width: progress }} />
          </div>
        )}
      </div>
    </div>
  );
}
