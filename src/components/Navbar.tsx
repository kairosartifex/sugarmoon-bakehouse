"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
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
  { label: "Products", href: "/menu", indentClass: "md:pl-[18%]" },
  { label: "About", href: "/about", indentClass: "md:pl-[41%]" },
  { label: "Contact", href: "/contact", indentClass: "md:pl-[59%]" },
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

function triggerFlipBoard(container: HTMLElement | null) {
  if (!container) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const chars = container.querySelectorAll<HTMLElement>("[data-flip-char]");
  if (chars.length === 0) return;

  gsap.killTweensOf(chars);
  gsap.fromTo(
    chars,
    {
      rotationX: -90,
      opacity: 0,
      transformOrigin: "50% 0%",
      transformPerspective: 600,
    },
    {
      rotationX: 0,
      opacity: 1,
      stagger: { each: 0.1, from: "start" },
      duration: 0.3,
      ease: "power2.out",
      force3D: true,
    }
  );
}

function FlipBoardText({ text }: { text: string }) {
  return (
    <span className="inline-flex">
      {text.split("").map((char, index) => (
        <span
          key={`${text}-${index}`}
          data-flip-char
          className="inline-block will-change-transform"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

function BagCircleButton({
  totalCount,
  isActive,
  onClick,
  invertOnOpen = false,
  sizeClass = "h-10 w-10 sm:h-11 sm:w-11",
  iconClass = "h-5 w-5 sm:h-6 sm:w-6",
  extraClass = "",
}: {
  totalCount: number;
  isActive: boolean;
  onClick: () => void;
  invertOnOpen?: boolean;
  sizeClass?: string;
  iconClass?: string;
  extraClass?: string;
}) {
  return (
    <div className={`group/bag relative inline-flex ${extraClass}`}>
      <Button
        href="/bag"
        variant={invertOnOpen ? "surface" : "primary"}
        size="icon"
        onClick={onClick}
        aria-label={`Shopping bag${totalCount > 0 ? `, ${totalCount} items` : ""}`}
        aria-current={isActive ? "page" : undefined}
        className={`relative overflow-hidden ${sizeClass}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 scale-0 rounded-full transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform group-hover/bag:scale-100 ${
            invertOnOpen ? "bg-secondary" : "bg-white-lilac"
          }`}
        />
        <SolidBagIcon
          className={`relative z-10 transition-colors duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            invertOnOpen
              ? "text-primary"
              : "group-hover/bag:text-primary"
          } ${iconClass}`}
        />
      </Button>
      <span
        aria-hidden={totalCount === 0}
        className={`pointer-events-none absolute -top-1.5 -right-1.5 z-20 inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-primary bg-secondary px-1 font-secondary text-[11px] font-semibold leading-none text-primary tabular-nums transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
          totalCount > 0 ? "scale-100 opacity-100" : "scale-0 opacity-0"
        }`}
      >
        {totalCount > 99 ? "99+" : totalCount}
      </span>
    </div>
  );
}

function MenuToggleButton({
  open,
  onToggle,
  bagButton,
  className = "",
}: {
  open: boolean;
  onToggle: () => void;
  bagButton?: React.ReactNode;
  className?: string;
}) {
  const pillRef = useRef<HTMLButtonElement>(null);

  return (
    <div className={`pointer-events-auto inline-flex items-center gap-1.5 ${className}`}>
      <button
        ref={pillRef}
        type="button"
        onMouseEnter={() => triggerFlipBoard(pillRef.current)}
        onClick={() => {
          animateButtonPress(pillRef.current);
          onToggle();
        }}
        onPointerDown={() => animateButtonSquash(pillRef.current)}
        onPointerCancel={() => animateButtonRelease(pillRef.current)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="inline-flex items-center select-none touch-manipulation"
      >
        <span
          className={`inline-flex h-10 items-center justify-center rounded-full border-[1.5px] px-5 font-primary text-lg tracking-wide uppercase transition-colors duration-300 sm:h-11 sm:px-6 sm:text-xl ${
            open
              ? "border-surface/75 bg-transparent text-surface"
              : "border-primary bg-white-lilac text-primary"
          }`}
        >
          <FlipBoardText text={open ? "Close" : "Menu"} />
        </span>
      </button>

      {bagButton ?? null}
    </div>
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
  const bottomCurveRef = useRef<SVGSVGElement>(null);
  const hasMountedOverlay = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      const curve = bottomCurveRef.current;
      if (!overlay) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!hasMountedOverlay.current) {
        hasMountedOverlay.current = true;
        gsap.set(overlay, { yPercent: -120, autoAlpha: 0 });
        if (curve) gsap.set(curve, { scaleY: 1 });
        return;
      }

      gsap.killTweensOf(overlay);
      if (curve) gsap.killTweensOf(curve);
      const rows = gsap.utils.toArray<HTMLElement>("[data-menu-row]", overlay);
      const meta = gsap.utils.toArray<HTMLElement>("[data-menu-meta]", overlay);
      gsap.killTweensOf([...rows, ...meta]);

      if (prefersReducedMotion) {
        gsap.set(overlay, {
          yPercent: menuOpen ? 0 : -120,
          autoAlpha: menuOpen ? 1 : 0,
        });
        if (curve) gsap.set(curve, { scaleY: 0 });
        gsap.set([...rows, ...meta], { y: 0, opacity: menuOpen ? 1 : 0 });
        return;
      }

      if (menuOpen) {
        gsap.set(overlay, { autoAlpha: 1 });
        gsap.fromTo(
          overlay,
          { yPercent: -120 },
          {
            yPercent: 0,
            duration: 0.72,
            ease: EASE_SMOOTH,
            force3D: true,
          }
        );
        if (curve) {
          gsap.fromTo(
            curve,
            { scaleY: 1 },
            {
              scaleY: 0,
              duration: 0.72,
              ease: EASE_SMOOTH,
              force3D: true,
            }
          );
        }
        gsap.fromTo(
          rows,
          { y: -24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            delay: 0.18,
            ease: EASE_SMOOTH,
            force3D: true,
          }
        );
        gsap.fromTo(
          meta,
          { y: -12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            delay: 0.34,
            ease: EASE_SMOOTH,
            force3D: true,
          }
        );
      } else {
        gsap.to([...rows, ...meta], {
          opacity: 0,
          y: -16,
          duration: 0.28,
          ease: EASE_SMOOTH,
          force3D: true,
        });
        if (curve) {
          gsap.to(curve, {
            scaleY: 1,
            duration: 0.5,
            ease: EASE_SMOOTH,
            force3D: true,
          });
        }
        gsap.to(overlay, {
          yPercent: -120,
          duration: 0.65,
          ease: EASE_SMOOTH,
          force3D: true,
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
      navigate(href, { delayMs: 0 });
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        setMenuOpen(false);
      }, 550);
    }
  };

  return (
    <>
      {/* Full-Screen Staggered Editorial Menu Overlay (slides from top with morphing bottom curve) */}
      <div
        ref={overlayRef}
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-45 flex flex-col justify-between bg-primary px-4 pt-24 pb-24 text-surface opacity-0 will-change-transform sm:px-8 sm:pt-28 lg:px-16 xl:pt-28 xl:pb-12 ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Bottom sweeping curve that flattens as the menu finishes sliding down */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-14 h-14 overflow-hidden leading-none sm:-bottom-20 sm:h-20 md:-bottom-24 md:h-24 lg:-bottom-28 lg:h-28"
        >
          <svg
            ref={bottomCurveRef}
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="block h-full w-full origin-top will-change-transform"
          >
            <path
              d="M0,0 Q720,160 1440,0 L1440,-1 L0,-1 Z"
              fill="var(--grape-violet)"
            />
          </svg>
        </div>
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
                      onMouseEnter={(e) => {
                        prefetch(item.href);
                        triggerFlipBoard(e.currentTarget);
                      }}
                      onTouchStart={() => prefetch(item.href)}
                      onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
                      onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
                      onClick={(e) => handleOverlayNavigate(e, item.href)}
                      className={`inline-flex items-center font-primary text-[clamp(3.25rem,8.5vw,7rem)] leading-[0.9] tracking-[0.02em] uppercase select-none touch-manipulation transition-colors duration-300 ${
                        isActive
                          ? "text-secondary"
                          : "text-border hover:text-surface"
                      }`}
                    >
                      <FlipBoardText text={item.label} />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Social Links inside Overlay */}
        <div
          data-menu-meta
          className="flex flex-wrap items-center gap-6 font-secondary text-sm text-surface/85 sm:gap-8 sm:text-base"
        >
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
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={menuOpen ? 0 : -1}
            className="inline-flex items-center gap-1 py-1 transition-colors hover:text-secondary"
          >
            Facebook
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

      {/* Top Header: Brand Center, Menu + Bag Right (Desktop) */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-50 w-full">
        <nav
          aria-label="Primary Navigation"
          className="site-grid items-center py-5 sm:py-6"
        >
          {/* Left Spacer (Desktop) */}
          <div className="hidden xl:col-span-4 xl:block" />

          {/* Center: Brand Wordmark (centered across all breakpoints) */}
          <div className="pointer-events-auto col-span-4 flex justify-center md:col-span-8 lg:col-span-12 xl:col-span-4">
            <Button
              href="/"
              variant="ghost"
              delayMs={0}
              onClick={() => {
                if (menuOpen) {
                  if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
                  closeTimerRef.current = setTimeout(() => {
                    setMenuOpen(false);
                  }, 550);
                }
              }}
              className={`h-auto whitespace-nowrap px-3 py-1 font-primary text-3xl tracking-wide uppercase transition-colors duration-300 sm:text-4xl xl:text-[40px] ${
                menuOpen ? "text-surface" : "text-primary"
              }`}
            >
              Sugarmoon
            </Button>
          </div>

          {/* Right: Desktop Paired Menu Pill + Bag Circle (1280px+) */}
          <div className="pointer-events-auto hidden xl:col-span-4 xl:flex xl:items-center xl:justify-end">
            <MenuToggleButton
              open={menuOpen}
              onToggle={() => setMenuOpen((prev) => !prev)}
              bagButton={
                <BagCircleButton
                  totalCount={totalCount}
                  isActive={currentPath === "/bag"}
                  invertOnOpen={menuOpen}
                  onClick={() => {
                    if (menuOpen) {
                      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
                      closeTimerRef.current = setTimeout(() => {
                        setMenuOpen(false);
                      }, 550);
                    }
                  }}
                />
              }
            />
          </div>
        </nav>
      </header>

      {/* Mobile & Tablet Fixed Bottom Thumb-Zone Dock (< 1280px) */}
      <div className="pointer-events-none fixed right-0 bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 z-50 xl:hidden">
        <div className="site-grid">
          <div className="col-span-4 flex items-center justify-between md:col-span-8 lg:col-span-12">
            <Button
              type="button"
              variant={menuOpen ? "surface" : "surface"}
              size="icon"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="pointer-events-auto h-11 w-11 border-[1.5px] border-primary shadow-[2px_8px_12px_oklch(29.76%_0.1063_308.03/0.08)]"
            >
              {menuOpen ? (
                <X className="h-5 w-5 text-primary sm:h-6 sm:w-6" strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5 text-primary sm:h-6 sm:w-6" strokeWidth={2.5} aria-hidden="true" />
              )}
            </Button>

            <BagCircleButton
              totalCount={totalCount}
              isActive={currentPath === "/bag"}
              invertOnOpen={menuOpen}
              onClick={() => {
                if (menuOpen) {
                  if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
                  closeTimerRef.current = setTimeout(() => {
                    setMenuOpen(false);
                  }, 550);
                }
              }}
              sizeClass="h-11 w-11 shadow-[2px_8px_12px_oklch(29.76%_0.1063_308.03/0.08)]"
              extraClass="pointer-events-auto"
            />
          </div>
        </div>
      </div>
    </>
  );
}
