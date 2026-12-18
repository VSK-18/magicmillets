"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { contact, nav, whatsappLink } from "@/content/site";
import { media } from "@/lib/media";
import { getLenis } from "@/lib/lenis";
import { Mail, Phone, WhatsApp } from "@/components/icons";

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 12,
    () => false,
  );
  const menuId = useId();

  // Lock page scroll while the phone menu is open.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.dataset.menuOpen = "true";
    getLenis()?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      delete root.dataset.menuOpen;
      getLenis()?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close the menu if this header is ever hidden by a route transition.
  useLayoutEffect(() => () => setOpen(false), []);

  const solid = scrolled || open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          solid ? "bg-paper/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link
            href="/"
            onNavigate={() => setOpen(false)}
            className="relative z-10 shrink-0"
            aria-label="Magic Millets home"
          >
            <Image
              src={media("Magic-Millets-Logo.png")}
              alt="Magic Millets — Ancient to Urban!!"
              width={300}
              height={118}
              preload
              className="h-11 w-auto sm:h-12"
            />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative block rounded-full px-3 py-2 text-[0.9rem] leading-6 font-medium whitespace-nowrap transition-colors ${
                        active ? "text-kokum" : "text-ink/80 hover:text-kokum"
                      }`}
                    >
                      {item.label}
                      <span
                        aria-hidden
                        className={`absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-saffron transition-all duration-300 ${
                          active ? "opacity-100" : "scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-60"
                        }`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative z-10 flex items-center gap-2">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${contact.phoneDisplay}`}
              className="hidden items-center gap-2 rounded-full bg-kokum px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-paper shadow-[0_8px_24px_-12px_rgb(109_10_49/0.8)] transition-colors hover:bg-kokum-deep sm:inline-flex"
            >
              <WhatsApp className="size-4" />
              <span className="lg:hidden xl:inline">{contact.phoneDisplay}</span>
              <span className="hidden lg:inline xl:hidden">WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={menuId}
              className="flex size-11 items-center justify-center rounded-full border border-line bg-paper/70 lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="relative block h-3 w-5">
                <span
                  className={`absolute left-0 h-[1.5px] w-5 bg-ink transition-transform duration-300 ${
                    open ? "top-1.5 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 h-[1.5px] w-5 bg-ink transition-transform duration-300 ${
                    open ? "top-1.5 -rotate-45" : "top-3"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-paper px-6 pt-24 pb-10 lg:hidden"
            data-lenis-prevent
          >
            <nav aria-label="Mobile">
              <ol className="space-y-1">
                {nav.map((item, i) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * i + 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href={item.href}
                        onNavigate={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className="flex items-baseline gap-4 border-b border-line py-3"
                      >
                        <span className="w-6 font-sans text-xs font-semibold text-saffron tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-display text-[2rem] leading-tight ${active ? "text-kokum" : "text-ink"}`}
                        >
                          {item.label}
                        </span>
                      </Link>
                    </motion.li>
                  );
                })}
              </ol>
            </nav>
            <div className="mt-auto space-y-3 pt-10 text-sm text-muted">
              <a href={contact.phoneHref} className="flex items-center gap-3">
                <Phone className="size-4 text-kokum" /> {contact.phoneDisplay}
              </a>
              <a href={`mailto:${contact.email}`} className="flex items-center gap-3">
                <Mail className="size-4 text-kokum" /> {contact.email}
              </a>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-kokum px-5 py-3 font-semibold text-paper"
              >
                <WhatsApp className="size-4" /> Chat on WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
