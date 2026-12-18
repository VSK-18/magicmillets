"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePrefersReducedMotion, useQualityTier, useWebGLSupport } from "@/lib/hooks";
import type { SceneProps } from "./types";
import type { SeedSlug } from "./seedPalettes";

const BrandPacks = dynamic(() => import("./BrandPacks"), { ssr: false });
const MilletField = dynamic(() => import("./MilletField"), { ssr: false });
const SeedTray = dynamic(() => import("./SeedTray"), { ssr: false });

type SceneChoice =
  | {
      scene: "packs";
      /** Pack photos, one per brand. */ images: string[];
      /** Index of the pack to show. */ brand: number;
    }
  | { scene: "field"; /** Height the camera looks at: higher puts the horizon lower. */ lookAtY?: number }
  | { scene: "tray"; variety: SeedSlug };

type Props = SceneChoice & {
  /** Shown before the scene is ready, and instead of it without WebGL. */
  fallback: ReactNode;
  className?: string;
};

/**
 * Loads a WebGL scene only when it nears the viewport, pauses it when it is
 * scrolled away, and keeps a still fallback underneath until the first frame
 * is drawn. Without WebGL the fallback simply stays.
 */
export function SceneMount(props: Props) {
  const { fallback, className = "" } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const webgl = useWebGLSupport();
  const reduced = usePrefersReducedMotion();
  const tier = useQualityTier();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "400px 0px" },
    );
    const visibleObserver = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "60px 0px",
    });
    nearObserver.observe(el);
    visibleObserver.observe(el);
    return () => {
      nearObserver.disconnect();
      visibleObserver.disconnect();
      setVisible(false);
    };
  }, []);

  const sceneProps: SceneProps = {
    active: visible,
    reduced,
    tier,
    onReady: () => setReady(true),
  };

  const showScene = webgl && near;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}
        aria-hidden={showScene ? true : undefined}
      >
        {fallback}
      </div>
      {showScene && (
        <div
          aria-hidden
          className={`absolute inset-0 touch-pan-y transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
        >
          {props.scene === "packs" && <BrandPacks {...sceneProps} images={props.images} brand={props.brand} />}
          {props.scene === "field" && <MilletField {...sceneProps} lookAtY={props.lookAtY} />}
          {props.scene === "tray" && <SeedTray {...sceneProps} variety={props.variety} />}
        </div>
      )}
    </div>
  );
}
