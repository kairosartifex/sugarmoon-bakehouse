"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, X } from "lucide-react";
import {
  animateButtonPress,
  animateButtonRelease,
  animateButtonSquash,
} from "@/lib/buttonMotion";
import { EASE_SMOOTH } from "@/lib/ease";
import { Button } from "./Button";
import { useCart } from "./CartContext";
import { usePageTransition } from "./PageTransitionContext";

gsap.registerPlugin(useGSAP);

const NAV_LINKS = [
  { label: "Home", href: "/", indentClass: "md:pl-0" },
  { label: "Menu", href: "/menu", indentClass: "md:pl-[18%]" },
  { label: "About", href: "/about", indentClass: "md:pl-[34%]" },
  { label: "Contact", href: "/contact", indentClass: "md:pl-[50%]" },
] as const;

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

function MenuToggleButton({
  open,
  onToggle,
  className = "",
}: {
  open: boolean;
  onToggle: () => void;
  className?: string;
}) {
  const pillRef = useRef<HTMLButtonElement>(null);

  return (
    <button
      ref={pillRef}
      type="button"
      onClick={() => {
        animateButtonPress(pillRef.current);
        onToggle();
      }}
      onPointerDown={() => animateButtonSquash(pillRef.current)}
      onPointerCancel={() => animateButtonRelease(pillRef.current)}
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      className={`pointer-events-auto inline-flex items-center gap-1.5 select-none touch-manipulation ${className}`}
    >
      <span
        className={`inline-flex h-10 items-center justify-center rounded-full border-[1.5px] px-5 font-primary text-lg tracking-wide uppercase transition-colors duration-300 sm:h-11 sm:px-6 sm:text-xl ${
          open
            ? "border-surface/75 bg-transparent text-surface"
            : "border-primary bg-white-lilac text-primary"
        }`}
      >
        {open ? "Close" : "Menu"}
      </span>
      <span
        aria-hidden="true"
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 sm:h-11 sm:w-11 ${
          open
            ? "bg-white-lilac text-primary"
            : "border-[1.5px] border-primary bg-secondary text-primary"
        }`}
      >
        {open ? (
          <X className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.5} />
        ) : (
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
            <path d="M8 1L15 8L8 15L1 8Z" />
          </svg>
        )}
      </span>
    </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { pendingPath, navigate, prefetch } = usePageTransition();
  const { totalCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const currentPath = pendingPath ?? pathname;
  const activeLabel =
    NAV_LINKS.find((item) => item.href === currentPath)?.label ?? null;

  const overlayRef = useRef<HTMLDivElement>(null);
  const hasMountedOverlay = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!hasMountedOverlay.current) {
        hasMountedOverlay.current = true;
        gsap.set(overlay, {
          clipPath: "circle(0% at 92% 6%)",
          WebkitClipPath: "circle(0% at 92% 6%)",
          autoAlpha: 0,
        });
        return;
      }

      gsap.killTweensOf(overlay);
      const rows = gsap.utils.toArray<HTMLElement>("[data-menu-row]", overlay);
      const meta = gsap.utils.toArray<HTMLElement>("[data-menu-meta]", overlay);
      gsap.killTweensOf([...rows, ...meta]);

      if (prefersReducedMotion) {
        gsap.set(overlay, {
          clipPath: menuOpen ? "circle(150% at 92% 6%)" : "circle(0% at 92% 6%)",
          WebkitClipPath: menuOpen
            ? "circle(150% at 92% 6%)"
            : "circle(0% at 92% 6%)",
          autoAlpha: menuOpen ? 1 : 0,
        });
        gsap.set([...rows, ...meta], { y: 0, opacity: menuOpen ? 1 : 0 });
        return;
      }

      if (menuOpen) {
        gsap.set(overlay, { autoAlpha: 1 });
        gsap.to(overlay, {
          clipPath: "circle(150% at 92% 6%)",
          WebkitClipPath: "circle(150% at 92% 6%)",
          duration: 0.65,
          ease: EASE_SMOOTH,
        });
        gsap.fromTo(
          rows,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            delay: 0.16,
            ease: EASE_SMOOTH,
            force3D: true,
          }
        );
        gsap.fromTo(
          meta,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            delay: 0.32,
            ease: EASE_SMOOTH,
            force3D: true,
          }
        );
      } else {
        gsap.to(overlay, {
          clipPath: "circle(0% at 92% 6%)",
          WebkitClipPath: "circle(0% at 92% 6%)",
          duration: 0.45,
          ease: EASE_SMOOTH,
          onComplete: () => {
            gsap.set(overlay, { autoAlpha: 0 });
          },
        });
      }
    },
    { scope: overlayRef, dependencies: [menuOpen] }
  );

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const handleOverlayNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    animateButtonPress(e.currentTarget);
    if (
      href.startsWith("/") &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey
    ) {
      e.preventDefault();
      navigate(href, { delayMs: 420 });
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        setMenuOpen(false);
      }, 480);
    }
  };

  return (
    <>
      {/* Full-Screen Staggered Editorial Menu Overlay */}
      <div
        ref={overlayRef}
        aria-hidden={!menuOpen}
        style={{
          clipPath: "circle(0% at 92% 6%)",
          WebkitClipPath: "circle(0% at 92% 6%)",
        }}
        className={`fixed inset-0 z-45 flex flex-col justify-between bg-primary px-4 pt-24 pb-24 text-surface opacity-0 sm:px-8 sm:pt-28 lg:px-16 xl:pt-28 xl:pb-12 ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Staggered Horizontal-Rule Navigation Links */}
        <nav aria-label="Full screen menu" className="my-auto w-full">
          <ul className="flex w-full flex-col border-t border-border/25">
            {NAV_LINKS.map((item) => {
              const isActive = activeLabel === item.label;
              return (
                <li
                  key={item.href}
                  data-menu-row
                  className="border-b border-border/25"
                >
                  <div className={`py-2 sm:py-3 ${item.indentClass}`}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      tabIndex={menuOpen ? 0 : -1}
                      onMouseEnter={() => prefetch(item.href)}
                      onTouchStart={() => prefetch(item.href)}
                      onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
                      onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
                      onClick={(e) => handleOverlayNavigate(e, item.href)}
                      className={`inline-flex items-center gap-3 font-primary text-[clamp(3.25rem,8.5vw,7rem)] leading-[0.9] tracking-[0.02em] uppercase select-none touch-manipulation transition-colors duration-300 ${
                        isActive
                          ? "text-secondary"
                          : "text-border hover:text-surface"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive ? (
                        <svg
                          viewBox="0 0 16 16"
                          aria-hidden="true"
                          className="h-4 w-4 text-secondary sm:h-5 sm:w-5"
                          fill="currentColor"
                        >
                          <path d="M8 1L15 8L8 15L1 8Z" />
                        </svg>
                      ) : null}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Utility Links inside Overlay */}
        <div
          data-menu-meta
          className="flex flex-wrap items-center gap-6 font-secondary text-sm text-surface/85 sm:gap-8 sm:text-base"
        >
          <Link
            href="/bag"
            prefetch={false}
            tabIndex={menuOpen ? 0 : -1}
            onMouseEnter={() => prefetch("/bag")}
            onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
            onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
            onClick={(e) => handleOverlayNavigate(e, "/bag")}
            className="inline-block py-1 transition-colors hover:text-secondary"
          >
            Bag{totalCount > 0 ? ` (${totalCount})` : ""}
          </Link>
          <Link
            href="/faq"
            prefetch={false}
            tabIndex={menuOpen ? 0 : -1}
            onMouseEnter={() => prefetch("/faq")}
            onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
            onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
            onClick={(e) => handleOverlayNavigate(e, "/faq")}
            className="inline-block py-1 transition-colors hover:text-secondary"
          >
            FAQ
          </Link>
          <a
            href="https://instagram.com/sugarmoon.bakehouse"
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={menuOpen ? 0 : -1}
            className="inline-flex items-center gap-1 py-1 transition-colors hover:text-secondary"
          >
            Instagram
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="https://wa.me/919930167868"
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={menuOpen ? 0 : -1}
            className="inline-flex items-center gap-1 py-1 transition-colors hover:text-secondary"
          >
            WhatsApp
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Top Header: Cart Left (Desktop), Brand Center, Menu+Dot Right (Desktop) */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-50 w-full">
        <nav
          aria-label="Primary Navigation"
          className="site-grid items-center py-5 sm:py-6"
        >
          {/* Left: Desktop Cart Button (1280px+) */}
          <div className="pointer-events-auto hidden xl:col-span-4 xl:flex xl:items-center">
            <Button
              href="/bag"
              variant={currentPath === "/bag" ? "primary" : "surface"}
              size="icon"
              onClick={() => setMenuOpen(false)}
              aria-label={`Shopping bag${totalCount > 0 ? `, ${totalCount} items` : ""}`}
              aria-current={currentPath === "/bag" ? "page" : undefined}
              className="relative overflow-visible border-[1.5px] border-primary"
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

          {/* Center: Brand Wordmark (centered across all breakpoints) */}
          <div className="pointer-events-auto col-span-4 flex justify-center md:col-span-8 lg:col-span-12 xl:col-span-4">
            <Button
              href="/"
              variant="ghost"
              onClick={() => setMenuOpen(false)}
              className={`h-auto whitespace-nowrap px-3 py-1 font-primary text-3xl tracking-wide uppercase transition-colors duration-300 sm:text-4xl xl:text-[40px] ${
                menuOpen ? "text-surface" : "text-primary"
              }`}
            >
              Sugarmoon
            </Button>
          </div>

          {/* Right: Desktop Paired Menu Pill + Circle (1280px+) */}
          <div className="pointer-events-auto hidden xl:col-span-4 xl:flex xl:items-center xl:justify-end">
            <MenuToggleButton
              open={menuOpen}
              onToggle={() => setMenuOpen((prev) => !prev)}
            />
          </div>
        </nav>
      </header>

      {/* Mobile & Tablet Fixed Bottom Thumb-Zone Dock (< 1280px) */}
      <div className="pointer-events-none fixed right-0 bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 z-50 xl:hidden">
        <div className="site-grid">
          <div className="col-span-4 flex items-center justify-between md:col-span-8 lg:col-span-12">
            <MenuToggleButton
              open={menuOpen}
              onToggle={() => setMenuOpen((prev) => !prev)}
              className="shadow-[2px_8px_12px_oklch(29.76%_0.1063_308.03/0.08)]"
            />

            <Button
              href="/bag"
              variant={currentPath === "/bag" ? "primary" : "surface"}
              size="icon"
              aria-label={`Shopping bag${totalCount > 0 ? `, ${totalCount} items` : ""}`}
              aria-current={currentPath === "/bag" ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
              className="pointer-events-auto relative h-11 w-11 overflow-visible border-[1.5px] border-primary shadow-[2px_8px_12px_oklch(29.76%_0.1063_308.03/0.08)]"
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
