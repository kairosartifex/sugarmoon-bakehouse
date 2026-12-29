"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Menu, X } from "lucide-react";
import { Button } from "./Button";
import { useCart } from "./CartContext";
import { usePageTransition } from "./PageTransitionContext";

gsap.registerPlugin(useGSAP);

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SolidBagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 4.5H5.4C5.88 4.5 6.3 4.83 6.41 5.3L7.1 8.2H19.45C20.23 8.2 20.8 8.95 20.57 9.7L18.92 15.15C18.76 15.68 18.27 16.05 17.71 16.05H8.5C7.92 16.05 7.41 15.65 7.28 15.08L5.38 6.5H3"
        fill="currentColor"
      />
      <path
        d="M3 4.5H5.4C5.88 4.5 6.3 4.83 6.41 5.3L8.15 13.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.25" cy="19.25" r="1.65" fill="currentColor" />
      <circle cx="17.25" cy="19.25" r="1.65" fill="currentColor" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { pendingPath } = usePageTransition();
  const { totalCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentPath = pendingPath ?? pathname;
  const activeLabel =
    NAV_LINKS.find((item) => item.href === currentPath)?.label ?? null;

  const dockScopeRef = useRef<HTMLDivElement>(null);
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
        gsap.set(drawer, { y: 16, scale: 0.94, opacity: 0 });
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
          y: 14,
          scale: 0.95,
          opacity: 0,
          duration: 0.22,
          ease: "power2.in",
        });
      }
    },
    { scope: dockScopeRef, dependencies: [mobileOpen] }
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
        dockScopeRef.current &&
        e.target instanceof Node &&
        !dockScopeRef.current.contains(e.target)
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
    <>
      {/* Top Header: Brand only on Mobile/Tablet, Full 3-zone Nav on Desktop */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-50 w-full">
        <nav
          aria-label="Primary Navigation"
          className="site-grid items-center py-5 sm:py-6"
        >
          {/* Left: Desktop Pill Navigation (1280px+) */}
          <div className="pointer-events-auto hidden xl:col-span-4 xl:flex">
            <ul className="inline-flex items-center gap-2">
              {NAV_LINKS.map((item) => {
                const isActive = activeLabel === item.label;
                return (
                  <li key={item.label}>
                    <Button
                      href={item.href}
                      variant="surface"
                      size="nav"
                      aria-current={isActive ? "page" : undefined}
                      className={`border-[1.5px] ${
                        isActive ? "border-primary" : "border-transparent"
                      }`}
                    >
                      {item.label}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Center: Brand Wordmark (centered across all breakpoints) */}
          <div className="pointer-events-auto col-span-4 flex justify-center md:col-span-8 lg:col-span-12 xl:col-span-4">
            <Button
              href="/"
              variant="ghost"
              className="h-auto whitespace-nowrap px-3 py-1 font-primary text-3xl tracking-wide text-primary uppercase sm:text-4xl xl:text-[40px]"
            >
              Sugarmoon
            </Button>
          </div>

          {/* Right: Desktop Bag Button (1280px+) */}
          <div className="pointer-events-auto hidden xl:col-span-4 xl:flex xl:items-center xl:justify-end">
            <Button
              href="/bag"
              variant={currentPath === "/bag" ? "primary" : "surface"}
              size="icon"
              aria-label={`Shopping bag${totalCount > 0 ? `, ${totalCount} items` : ""}`}
              aria-current={currentPath === "/bag" ? "page" : undefined}
              className="relative overflow-visible"
            >
              <SolidBagIcon className="h-6 w-6" />
              <span
                aria-hidden={totalCount === 0}
                className={`pointer-events-none absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-primary bg-secondary px-1 font-secondary text-[11px] font-semibold leading-none text-primary tabular-nums transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
                  totalCount > 0 ? "scale-100 opacity-100" : "scale-0 opacity-0"
                }`}
              >
                {totalCount > 99 ? "99+" : totalCount}
              </span>
            </Button>
          </div>
        </nav>
      </header>

      {/* Mobile & Tablet Fixed Bottom Thumb-Zone Dock (< 1280px) */}
      <div
        ref={dockScopeRef}
        className="pointer-events-none fixed right-0 bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 z-40 xl:hidden"
      >
        <div className="site-grid relative">
          {/* Upward Floating Navigation Drawer */}
          <div
            ref={mobileDrawerRef}
            aria-hidden={!mobileOpen}
            className={`absolute right-0 bottom-full left-0 mb-3 origin-bottom opacity-0 ${
              mobileOpen ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <div className="site-grid">
              <div className="col-span-4 rounded-3xl bg-white-lilac p-3 shadow-[2px_8px_12px_oklch(29.76%_0.1063_308.03/0.08)] md:col-span-6 md:col-start-2 md:p-4 lg:col-span-8 lg:col-start-3">
                <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-2">
                  {NAV_LINKS.map((item) => {
                    const isActive = activeLabel === item.label;
                    return (
                      <li key={item.label}>
                        <Button
                          href={item.href}
                          variant="ghost"
                          size="mobileNav"
                          tabIndex={mobileOpen ? 0 : -1}
                          onClick={() => {
                            if (closeTimerRef.current) {
                              clearTimeout(closeTimerRef.current);
                            }
                            closeTimerRef.current = setTimeout(() => {
                              setMobileOpen(false);
                            }, 480);
                          }}
                          aria-current={isActive ? "page" : undefined}
                          className={`border-[1.5px] bg-plum-violet/20 ${
                            isActive ? "border-primary" : "border-transparent"
                          }`}
                        >
                          {item.label}
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Floating Circular Menu & Bag Buttons */}
          <div className="col-span-4 flex items-center justify-between md:col-span-8 lg:col-span-12">
            <Button
              variant="surface"
              size="icon"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="pointer-events-auto h-12 w-12 shadow-[2px_8px_12px_oklch(29.76%_0.1063_308.03/0.08)] sm:h-12 sm:w-12"
            >
              {mobileOpen ? (
                <X className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
              ) : (
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
              )}
            </Button>

            <Button
              href="/bag"
              variant={currentPath === "/bag" ? "primary" : "surface"}
              size="icon"
              aria-label={`Shopping bag${totalCount > 0 ? `, ${totalCount} items` : ""}`}
              aria-current={currentPath === "/bag" ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
              className="pointer-events-auto relative h-12 w-12 overflow-visible shadow-[2px_8px_12px_oklch(29.76%_0.1063_308.03/0.08)] sm:h-12 sm:w-12"
            >
              <SolidBagIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              <span
                aria-hidden={totalCount === 0}
                className={`pointer-events-none absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-primary bg-secondary px-1 font-secondary text-[11px] font-semibold leading-none text-primary tabular-nums transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
                  totalCount > 0 ? "scale-100 opacity-100" : "scale-0 opacity-0"
                }`}
              >
                {totalCount > 99 ? "99+" : totalCount}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
