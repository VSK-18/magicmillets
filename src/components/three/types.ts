import type { QualityTier } from "@/lib/hooks";

export type SceneProps = {
  /** False while the scene is scrolled out of view: the render loop stops. */
  active: boolean;
  /** prefers-reduced-motion: draw one still, composed frame. */
  reduced: boolean;
  tier: QualityTier;
  /** Called once the first frame has been drawn. */
  onReady: () => void;
};
