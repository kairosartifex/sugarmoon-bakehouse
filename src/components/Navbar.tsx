"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Menu, X } from "lucide-react";
import { Button } from "./Button";
import { animateButtonPress } from "@/lib/buttonMotion";

gsap.registerPlugin(useGSAP);

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function SolidBagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8.5 8V6.5C8.5 4.57 10.07 3 12 3C13.93 3 15.5 4.57 15.5 6.5V8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M5.6 8.6C5.67 8.25 5.98 8 6.34 8H17.66C18.02 8 18.33 8.25 18.4 8.6L19.75 18.5C19.91 19.7 18.98 20.75 17.77 20.75H6.23C5.02 20.75 4.09 19.7 4.25 18.5L5.6 8.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeLabel =
    NAV_LINKS.find((item) => item.href === pathname)?.label ?? "Home";

  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const activePillRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const hasMountedPill = useRef(false);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const hasMountedDrawer = useRef(false);

  const syncActivePill = useCallback((label: string, animate: boolean) => {
    const pill = activePillRef.current;
    const target = itemRefs.current[label];
    if (!pill || !target) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const x = target.offsetLeft;
    const width = target.offsetWidth;

    if (!animate || prefersReducedMotion) {
      gsap.set(pill, { x, width, opacity: 1 });
      return;
    }

    gsap.to(pill, {
      x,
      width,
      opacity: 1,
      duration: 0.4,
      ease: "back.out(1.25)",
    });
  }, []);

  useGSAP(
    () => {
      syncActivePill(activeLabel, hasMountedPill.current);
      hasMountedPill.current = true;
    },
    { scope: navRef, dependencies: [activeLabel] }
  );

  useGSAP(
    () => {
      const drawer = mobileDrawerRef.current;
      if (!drawer) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const items = drawer.querySelectorAll<HTMLElement>(".mobile-nav-item");

      if (!hasMountedDrawer.current) {
        hasMountedDrawer.current = true;
        gsap.set(drawer, { y: -16, scale: 0.94, opacity: 0 });
        gsap.set(items, { y: 12, scale: 0.96, opacity: 0 });
        return;
      }

      gsap.killTweensOf([drawer, items]);

      if (prefersReducedMotion) {
        gsap.set(drawer, {
          y: 0,
          scale: 1,
          opacity: mobileOpen ? 1 : 0,
        });
        gsap.set(items, {
          y: 0,
          scale: 1,
          opacity: mobileOpen ? 1 : 0,
        });
        return;
      }

      if (mobileOpen) {
        const tl = gsap.timeline();
        tl.to(drawer, {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: "back.out(1.5)",
        }).to(
          items,
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.38,
            stagger: 0.055,
            ease: "back.out(1.4)",
          },
          "-=0.3"
        );
      } else {
        gsap.to(items, {
          y: -6,
          opacity: 0,
          duration: 0.14,
          ease: "power2.in",
        });
        gsap.to(drawer, {
          y: -14,
          scale: 0.95,
          opacity: 0,
          duration: 0.22,
          ease: "power2.in",
        });
      }
    },
    { scope: headerRef, dependencies: [mobileOpen] }
  );

  useEffect(() => {
    const handleResize = () => syncActivePill(activeLabel, false);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [activeLabel, syncActivePill]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (
        headerRef.current &&
        e.target instanceof Node &&
        !headerRef.current.contains(e.target)
      ) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [mobileOpen]);

  return (
    <header ref={headerRef} className="relative z-30 w-full">
      <nav
        ref={navRef}
        aria-label="Primary Navigation"
        className="site-grid items-center py-5 sm:py-6"
      >
        {/* Left: Desktop Pill Navigation (1024px+) */}
        <div className="hidden lg:col-span-4 lg:flex">
          <ul className="relative inline-flex items-center">
            {/* Sliding Active Yellow Jasmine Pill */}
            <span
              ref={activePillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-10 h-10 rounded-full bg-secondary opacity-0"
            />
            {NAV_LINKS.map((item) => {
              const isActive = activeLabel === item.label;
              return (
                <li
                  key={item.label}
                  ref={(el) => {
                    itemRefs.current[item.label] = el;
                  }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-0 rounded-full bg-white-lilac"
                  />
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className="relative z-20 inline-flex h-10 items-center justify-center rounded-full px-3.5 font-primary text-base tracking-wide text-primary uppercase xl:px-5 xl:text-xl"
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Left: Mobile & Tablet Menu Toggle (4-col mobile / 8-col tablet) */}
        <div className="col-span-1 flex items-center md:col-span-2 lg:hidden">
          <Button
            variant="surface"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
            ) : (
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
            )}
          </Button>
        </div>

        {/* Center: Brand Wordmark */}
        <div className="col-span-2 flex justify-center md:col-span-4 lg:col-span-4">
          <Link
            href="/"
            className="whitespace-nowrap font-primary text-2xl tracking-wide text-primary uppercase sm:text-3xl lg:text-[28px] xl:text-[40px]"
          >
            Sugarmoon Bakehouse
          </Link>
        </div>

        {/* Right: Circular Solid Bag Icon */}
        <div className="col-span-1 flex items-center justify-end md:col-span-2 lg:col-span-4">
          <Button variant="surface" size="icon" aria-label="Shopping bag">
            <SolidBagIcon className="h-5 w-5 sm:h-6 sm:w-6" />
          </Button>
        </div>
      </nav>

      {/* Mobile & Tablet Floating Overlay Menu (never pushes hero down) */}
      <div
        ref={mobileDrawerRef}
        aria-hidden={!mobileOpen}
        className={`site-grid absolute top-full right-0 left-0 z-40 origin-top lg:hidden ${
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div className="col-span-4 rounded-3xl bg-white-lilac p-3 shadow-[2px_8px_12px_oklch(29.76%_0.1063_308.03/0.08)] md:col-span-8 md:p-4">
          <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {NAV_LINKS.map((item) => {
              const isActive = activeLabel === item.label;
              return (
                <li key={item.label} className="mobile-nav-item">
                  <Link
                    href={item.href}
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={(e) => {
                      animateButtonPress(e.currentTarget);
                      setMobileOpen(false);
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex h-12 items-center rounded-full px-5 font-primary text-2xl tracking-wide text-primary uppercase ${
                      isActive ? "bg-secondary" : "bg-plum-violet/20"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
}
