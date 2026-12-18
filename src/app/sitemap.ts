import type { MetadataRoute } from "next";
import { nav } from "@/content/site";

const base = "https://www.magicmillets.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...nav.map((item) => item.href), "/enquiry"].map((path) => ({
    url: `${base}${path === "/" ? "" : path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
