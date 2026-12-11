"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn, uiEvents } from "@/lib/utils";

const links = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/lab", label: "Lab" },
  { href: "/contact", label: "Contact" },
];

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="Akshit Sharma, home">
      {/* Route mark: a dot on a short trail, the same language as the home page route. */}
      <svg aria-hidden viewBox="0 0 24 24" className="size-6">
        <path
          d="M3 19c5 0 5-8 10-8s4-6 8-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="0.5 4"
          className="text-text-strong/50"
        />
        <circle cx="21" cy="5" r="3" className="fill-sun transition-transform duration-300 group-hover:scale-125 [transform-box:fill-box] [transform-origin:center]" />
      </svg>
      <span className="text-[1.05rem] font-extrabold tracking-tight text-text-strong">Akshit Sharma</span>
    </Link>
  );
}

export function Nav() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 8);
    setHidden(y > prev && y > 160 && !open);
  });

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <motion.header
        animate={{ y: hidden ? "-100%" : 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        onFocusCapture={() => setHidden(false)}
        className={cn(
          "fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-colors",
        )}
      >
        <div
          className={cn(
            "mx-auto flex h-14 max-w-[1180px] items-center justify-between gap-4 rounded-full border px-4 backdrop-blur-md transition-[background,border-color,box-shadow] sm:px-5",
            scrolled
              ? "border-white/60 bg-white/80 shadow-[0_8px_30px_-12px_rgb(14_34_56/0.25)]"
              : "border-transparent bg-white/40",
          )}
        >
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-md px-3 py-2 text-sm transition-colors",
                    active ? "text-text-strong" : "text-muted hover:text-text-strong",
                  )}
                >
                  {l.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-3 -bottom-px h-px bg-accent"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => uiEvents.openPalette()}
              className="hidden h-9 items-center gap-2 rounded-[var(--radius-md)] border border-border px-2.5 text-sm text-muted transition-colors hover:border-border-strong hover:text-text-strong sm:inline-flex"
              aria-label="Open command palette"
            >
              Search <span className="kbd">⌘K</span>
            </button>
            <button
              type="button"
              onClick={() => uiEvents.openChat()}
              className="hidden h-9 items-center gap-1.5 rounded-full border border-accent/50 bg-accent-soft px-3.5 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-accent-fg md:inline-flex"
            >
              <Sparkles className="size-3.5" /> Ask AI
            </button>
            <button
              type="button"
              className="inline-flex size-9 items-center justify-center rounded-md text-text md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-bg pt-24 md:hidden"
          >
            <nav aria-label="Mobile" className="container-page flex flex-col gap-1">
              {[{ href: "/", label: "Home" }, ...links].map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block border-b border-border py-4 text-3xl font-semibold tracking-tight text-text-strong"
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-accent-fg"
                  onClick={() => {
                    setOpen(false);
                    uiEvents.openChat();
                  }}
                >
                  <Sparkles className="size-4" /> Ask my AI
                </button>
                <button
                  type="button"
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border font-semibold text-text-strong"
                  onClick={() => {
                    setOpen(false);
                    uiEvents.openPalette();
                  }}
                >
                  Search
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
