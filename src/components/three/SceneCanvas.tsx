"use client";

import { Canvas, useFrame, type CanvasProps } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Suspense, useRef, useState, type ReactNode } from "react";
import type { SceneProps } from "./types";

function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    // Let the browser paint this frame before fading the canvas in.
    requestAnimationFrame(onReady);
  });
  return null;
}

type Props = SceneProps & {
  camera: CanvasProps["camera"];
  children: ReactNode;
};

/** Shared canvas settings: transparent, untoned colour, capped pixel ratio. */
export function SceneCanvas({ active, reduced, tier, onReady, camera, children }: Props) {
  const [maxDpr, setMaxDpr] = useState(tier === "high" ? 1.75 : 1.5);
  const frameloop = !active ? "never" : reduced ? "demand" : "always";

  return (
    <Canvas
      flat
      dpr={[1, maxDpr]}
      frameloop={frameloop}
      camera={camera}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
    >
      <PerformanceMonitor onDecline={() => setMaxDpr(1)} />
      {/* A scene that loads textures suspends here, so the fallback stays until they are drawn. */}
      <Suspense fallback={null}>
        {children}
        <FirstFrame onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
