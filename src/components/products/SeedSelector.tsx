"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { SceneMount } from "@/components/three/SceneMount";
import { ButtonLink } from "@/components/ui/primitives";
import { ArrowRight } from "@/components/icons";
import { enquiryHref, seeds } from "@/content/site";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { media } from "@/lib/media";

/**
 * Four seeds on a winnowing tray. Choosing one tosses the heap and it lands as
 * that seed. Until someone chooses, it cycles through them on its own.
 */
export function SeedSelector() {
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const reduced = usePrefersReducedMotion();
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const seed = seeds[index];

  useEffect(() => {
    if (touched || reduced) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % seeds.length), 5200);
    return () => clearInterval(timer);
  }, [touched, reduced]);

  function choose(i: number) {
    setTouched(true);
    setIndex(i);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + seeds.length) % seeds.length;
    choose(next);
    buttons.current[next]?.focus();
  }

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12" onPointerEnter={() => setTouched(true)}>
      <div className="relative lg:col-span-7">
        <SceneMount
          scene="tray"
          variety={seed.slug}
          className="mx-auto aspect-[4/3] w-full max-w-[640px] lg:aspect-[6/5]"
          fallback={
            <div className="flex size-full items-center justify-center">
              <div className="relative aspect-[781/1020] h-[85%]">
                <Image
                  src={media(seed.image)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 40vw, 70vw"
                  className="object-contain"
                />
              </div>
            </div>
          }
        />
      </div>

      <div className="lg:col-span-5">
        <div role="radiogroup" aria-label="Millet seeds" onKeyDown={onKeyDown} className="grid gap-2.5">
          {seeds.map((s, i) => {
            const active = i === index;
            return (
              <button
                key={s.slug}
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => choose(i)}
                className={`group flex items-center gap-4 rounded-2xl border p-3 pr-5 text-left transition-all duration-300 ${
                  active
                    ? "border-kokum/30 bg-paper shadow-[0_20px_40px_-30px_rgb(43_26_18/0.6)]"
                    : "border-transparent hover:border-line hover:bg-paper/60"
                }`}
              >
                <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-line">
                  <Image src={media(s.image)} alt="" fill sizes="56px" className="scale-150 object-cover" />
                </span>
                <span className="flex-1">
                  <span className={`block font-display text-xl ${active ? "text-kokum" : "text-ink"}`}>{s.name}</span>
                </span>
                <span
                  aria-hidden
                  className={`size-2.5 rounded-full transition-all ${active ? "scale-100 bg-saffron" : "scale-0 bg-line"}`}
                />
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4" aria-live="polite">
          <ButtonLink href={enquiryHref(seed.name)}>
            Enquire about {seed.name.replace(" Seeds", "")}
            <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
