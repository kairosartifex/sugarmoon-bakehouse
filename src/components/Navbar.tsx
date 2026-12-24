"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Menu, X } from "lucide-react";
import { Button } from "./Button";
import { usePageTransition } from "./PageTransitionContext";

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
  const { pendingPath } = usePageTransition();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentPath = pendingPath ?? pathname;
  const activeLabel =
    NAV_LINKS.find((item) => item.href === currentPath)?.label ?? "Home";

  const headerRef = useRef<HTMLElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const hasMountedDrawer = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useGSAP(
    () => {
      const drawer = mobileDrawerRef.current;
      if (!drawer) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!hasMountedDrawer.current) {
        hasMountedDrawer.current = true;
        gsap.set(drawer, { y: -16, scale: 0.94, opacity: 0 });
        return;
      }

      gsap.killTweensOf(drawer);

      if (prefersReducedMotion) {
        gsap.set(drawer, {
          y: 0,
          scale: 1,
          opacity: mobileOpen ? 1 : 0,
        });
        return;
      }

      if (mobileOpen) {
        gsap.to(drawer, {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: "back.out(1.5)",
        });
      } else {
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
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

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
        aria-label="Primary Navigation"
        className="site-grid items-center py-5 sm:py-6"
      >
        {/* Left: Desktop Pill Navigation (1024px+) */}
        <div className="hidden lg:col-span-4 lg:flex">
          <ul className="inline-flex items-center">
            {NAV_LINKS.map((item) => {
              const isActive = activeLabel === item.label;
              return (
                <li key={item.label}>
                  <Button
                    href={item.href}
                    variant={isActive ? "secondary" : "surface"}
                    size="nav"
                    aria-current={isActive ? "page" : undefined}
                  >
                    {item.label}
                  </Button>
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
          <Button
            href="/"
            variant="ghost"
            delayMs={240}
            className="h-auto whitespace-nowrap px-3 py-1 font-primary text-2xl tracking-wide text-primary uppercase sm:text-3xl lg:text-[28px] xl:text-[40px]"
          >
            Sugarmoon
          </Button>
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
                <li key={item.label}>
                  <Button
                    href={item.href}
                    variant={isActive ? "secondary" : "ghost"}
                    size="mobileNav"
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={() => {
                      if (closeTimerRef.current) {
                        clearTimeout(closeTimerRef.current);
                      }
                      closeTimerRef.current = setTimeout(() => {
                        setMobileOpen(false);
                      }, 320);
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={isActive ? "" : "bg-plum-violet/20"}
                  >
                    {item.label}
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
}
