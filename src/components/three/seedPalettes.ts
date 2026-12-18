// Grain colour, size and shape for each seed, matched by eye to the brand's
// own photos of the four seed piles.
export type SeedSlug = "little" | "kodo" | "foxtail" | "barnyard";

export type SeedLook = {
  colors: [string, string, string];
  /** Grain length and width in scene units. */
  grain: [number, number];
};

export const seedLooks: Record<SeedSlug, SeedLook> = {
  little: { colors: ["#5c4a2b", "#7a6338", "#a88c55"], grain: [0.041, 0.033] },
  kodo: { colors: ["#bb8a50", "#a2743e", "#d4aa70"], grain: [0.054, 0.041] },
  foxtail: { colors: ["#cfa23f", "#b4862c", "#e4c068"], grain: [0.039, 0.033] },
  barnyard: { colors: ["#bba987", "#9f8c66", "#d6c9a8"], grain: [0.046, 0.036] },
};
