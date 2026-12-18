"use client";

import { useCallback, useSyncExternalStore } from "react";

function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  };
}

/** Live result of a CSS media query. Always false during server rendering. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback((onChange: () => void) => subscribeMedia(query)(onChange), [query]);
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

export type QualityTier = "high" | "low";

/**
 * Phones, coarse pointers and low-core machines get the "low" tier: fewer
 * grains and blades, a lower pixel ratio and no extra passes.
 */
export function useQualityTier(): QualityTier {
  const small = useMediaQuery("(max-width: 767px), (pointer: coarse)");
  const weak = useSyncExternalStore(
    noopSubscribe,
    () => (navigator.hardwareConcurrency ?? 8) <= 4,
    () => false,
  );
  return small || weak ? "low" : "high";
}

function noopSubscribe() {
  return () => {};
}

let webglCache: boolean | null = null;

function detectWebGL() {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    webglCache = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** Whether this browser can create a WebGL context. False on the server. */
export function useWebGLSupport() {
  return useSyncExternalStore(noopSubscribe, detectWebGL, () => false);
}
