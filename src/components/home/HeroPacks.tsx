"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PACK_CLIP_PATH } from "@/components/three/packOutline";
import { SceneMount } from "@/components/three/SceneMount";
import { Reveal } from "@/components/ui/Reveal";
import { bhagar } from "@/content/site";
import { media } from "@/lib/media";

const packImages = bhagar.map((b) => media(b.image));

const chips = [
  { text: "Sortex cleaned", pos: "left-0 top-[16%] sm:left-[2%]" },
  { text: "500g & 30kg packs", pos: "right-0 top-[64%] sm:right-[1%]" },
];

/**
 * The home hero's 3D pack. It turns to the next bhagar brand every few
 * seconds (the bar on the active button shows when), until the visitor
 * picks one. Hovering pauses it; so does scrolling it out of view.
 */
export function HeroPacks() {
  const [index, setIndex] = useState(0);
  const [cycling, setCycling] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const current = bhagar[index];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[12%] top-[14%] bottom-[22%] rounded-full opacity-90 blur-3xl transition-colors duration-1000"
        style={{ backgroundColor: current.tint }}
      />

      <SceneMount
        scene="packs"
        images={packImages}
        brand={index}
        className="mx-auto aspect-[4/5] w-full max-w-[680px] sm:aspect-square lg:aspect-auto lg:h-[clamp(520px,calc(100svh-120px),780px)] [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent),linear-gradient(to_bottom,transparent,black_5%,black_95%,transparent)] [mask-composite:intersect]"
        fallback={
          <div className="flex size-full items-center justify-center">
            <Image
              src={media(current.image)}
              alt={`${current.name}, 500g pack`}
              width={460}
              height={600}
              preload={index === 0}
              sizes="(min-width: 1024px) 360px, 55vw"
              className="h-[56%] w-auto"
              style={{ clipPath: PACK_CLIP_PATH }}
            />
          </div>
        }
      />

      <ul
        aria-label="At a glance"
        className="pointer-events-none absolute inset-0 text-[0.8rem] font-semibold text-ink sm:text-sm"
      >
        {chips.map((chip, i) => (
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

      <Reveal delay={1.1} y={10} className="absolute inset-x-0 bottom-[2%]">
        <div role="group" aria-label="Our bhagar packs" className="flex flex-wrap justify-center gap-2 px-2">
          {bhagar.map((b, i) => {
            const active = i === index;
            return (
              <button
                key={b.slug}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setIndex(i);
                  setCycling(false);
                }}
                className={`relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors sm:text-sm ${
                  active ? "border-kokum bg-kokum text-paper" : "border-line bg-paper/80 text-ink hover:border-kokum/40"
                }`}
              >
                <span
                  aria-hidden
                  className="size-2.5 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: b.tint }}
                />
                {b.name.replace(/ Bhagar$/, "")}
                {cycling && active && (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 bottom-1 h-0.5 origin-left animate-pack-progress rounded-full bg-saffron motion-reduce:hidden"
                    style={{ animationPlayState: hovering || !onScreen ? "paused" : "running" }}
                    onAnimationEnd={() => setIndex((index + 1) % bhagar.length)}
                  />
                )}
              </button>
            );
          })}
        </div>
      </Reveal>
    </div>
  );
}
