import type { NextConfig } from "next";

// Pages of the old PHP site, mapped to their new routes so existing links
// and search results keep working. Query strings (such as ?for= on the
// enquiry page) are carried over by Next.js automatically.
const legacyPages: Array<[string, string]> = [
  ["/index.php", "/"],
  ["/about-us.php", "/about-us"],
  ["/why-millets.php", "/why-millets"],
  ["/processing-unit.php", "/processing-unit"],
  ["/products.php", "/products"],
  ["/recipes.php", "/recipes"],
  ["/contact-us.php", "/contact-us"],
  ["/enquiry.php", "/enquiry"],
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // The brand photos are still served from the old site (see
    // src/lib/media.ts). Once they live in public/images, remove
    // `unoptimized` to turn the image optimizer back on.
    unoptimized: true,
    qualities: [75, 85],
  },
  async redirects() {
    return legacyPages.map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;
