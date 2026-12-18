import type { Metadata, Viewport } from "next";
import { Figtree, Platypi, Tiro_Devanagari_Marathi } from "next/font/google";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import "./globals.css";

const platypi = Platypi({
  variable: "--font-platypi",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const tiroMarathi = Tiro_Devanagari_Marathi({
  variable: "--font-tiro-marathi",
  weight: "400",
  subsets: ["devanagari"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.magicmillets.com"),
  title: {
    default: "Magic Millets — Manufacturer & Supplier of Premium Bhagar",
    template: "%s · Magic Millets",
  },
  description:
    "Since 1959, Magic Millets Pvt. Ltd. of Nashik manufactures and supplies premium bhagar (little millet), also known as Millet, Samo or Moriyo, in 500g and 30kg packs.",
  keywords: ["bhagar", "little millet", "samo", "moriyo", "millet supplier", "Nashik", "Magic Millets"],
  openGraph: {
    type: "website",
    siteName: "Magic Millets",
    locale: "en_IN",
    title: "Magic Millets — Manufacturer & Supplier of Premium Bhagar",
    description: "Premium bhagar from Nashik since 1959. Also known as Millet, Samo or Moriyo.",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf7ef",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${platypi.variable} ${figtree.variable} ${tiroMarathi.variable} antialiased`}>
      <body className="paper-grain flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-kokum px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </SmoothScroll>
      </body>
    </html>
  );
}
