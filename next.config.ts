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
