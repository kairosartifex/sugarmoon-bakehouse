"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  animateButtonPress,
  animateButtonRelease,
  animateButtonSquash,
} from "@/lib/buttonMotion";
import { BASE_ORGANIC_POINTS, buildOrganicWavePath } from "@/lib/wavePath";
import { usePageTransition } from "./PageTransitionContext";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FOOTER_WAVE_PATH = buildOrganicWavePath(BASE_ORGANIC_POINTS, 1440, 160, true);

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

const CONNECT_LINKS = [
  {
    label: "Instagram",
    href: "https://instagram.com/sugarmoon.bakehouse",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-7 w-7 sm:h-8 sm:w-8"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm9.75 3.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
        />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-7 w-7 sm:h-8 sm:w-8"
        aria-hidden="true"
      >
        <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/919930167868",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-7 w-7 sm:h-8 sm:w-8"
        aria-hidden="true"
      >
        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2m5.82 14.12c-.25.7-1.44 1.34-2 1.42-.51.08-1.15.11-1.85-.12-.43-.14-.98-.32-1.68-.62-2.95-1.28-4.88-4.26-5.03-4.46-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.05.91 2.2.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.31.4-.44.54-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.65-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.17 1.43Z" />
      </svg>
    ),
  },
] as const;

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms And Conditions", href: "/terms" },
  { label: "Ordering", href: "/ordering" },
  { label: "Cancellation And Refund", href: "/cancellation" },
] as const;

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const topWaveRef = useRef<HTMLDivElement>(null);
  const { navigate, prefetch } = usePageTransition();

  useGSAP(
    () => {
      const footer = footerRef.current;
      const inner = innerRef.current;
      if (!footer || !inner) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return;

      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      const scrubAmount = isTouchDevice ? 0.25 : 0.6;

      gsap.fromTo(
        inner,
        { yPercent: -20 },
        {
          yPercent: 0,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: footer,
            start: "top bottom",
            end: "bottom bottom",
            scrub: scrubAmount,
          },
        }
      );

      if (wordmarkRef.current) {
        gsap.fromTo(
          wordmarkRef.current,
          { yPercent: 18 },
          {
            yPercent: 0,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: footer,
              start: "top bottom",
              end: "bottom bottom",
              scrub: scrubAmount,
            },
          }
        );
      }

      if (topWaveRef.current) {
        gsap.fromTo(
          topWaveRef.current,
          { xPercent: -30 },
          {
            xPercent: 0,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: footer,
              start: "top bottom",
              end: "bottom top",
              scrub: scrubAmount,
            },
          }
        );
      }

      ScrollTrigger.refresh();
    },
    { scope: footerRef }
  );

  const handleInternalClick = (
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
    }
  };

  const linkClass =
    "relative inline-block py-0.5 select-none touch-manipulation after:pointer-events-none after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100";

  return (
    <footer
      ref={footerRef}
      aria-label="Site footer"
      className="relative z-20 w-full bg-plum-violet text-primary"
    >
      {/* Top scroll-animated wave overlapping the section above across all pages */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-14 h-14 overflow-hidden bg-transparent leading-none sm:-top-20 sm:h-20 md:-top-28 md:h-28 lg:-top-32 lg:h-32"
      >
        <div ref={topWaveRef} className="h-full w-[200%] will-change-transform">
          <svg
            viewBox="0 0 2880 160"
            preserveAspectRatio="none"
            className="block h-full w-full"
          >
            <path d={FOOTER_WAVE_PATH} fill="var(--plum-violet)" />
          </svg>
        </div>
      </div>

      <div className="overflow-hidden">
        <div
          ref={innerRef}
          className="flex flex-col pt-14 will-change-transform sm:pt-20 lg:pt-24"
        >
        <div className="site-grid">
          {/* 3 Link Columns: Left (Navigation), Middle (Connect Icons), Right (Legal) */}
          <div className="col-span-4 grid grid-cols-2 gap-x-8 gap-y-10 md:col-span-8 md:flex md:items-start md:justify-between lg:col-span-12">
            {/* NAVIGATION */}
            <div>
              <h2 className="font-primary text-[28px] tracking-wide text-primary uppercase sm:text-[32px]">
                Navigation
              </h2>
              <ul className="mt-3 flex flex-col gap-1.5 font-secondary text-base text-primary/90 sm:text-lg lg:text-xl">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      onMouseEnter={() => prefetch(item.href)}
                      onTouchStart={() => prefetch(item.href)}
                      onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
                      onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
                      onClick={(e) => handleInternalClick(e, item.href)}
                      className={linkClass}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* CONNECT (Icons) */}
            <div>
              <h2 className="font-primary text-[28px] tracking-wide text-primary uppercase sm:text-[32px]">
                Connect
              </h2>
              <ul className="mt-4 flex items-center gap-4 text-primary">
                {CONNECT_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
                      onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
                      onClick={(e) => animateButtonPress(e.currentTarget)}
                      className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-primary select-none touch-manipulation after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:border after:border-primary after:scale-75 after:opacity-0 after:transition-[transform,opacity] after:duration-250 after:ease-out hover:after:scale-100 hover:after:opacity-100"
                    >
                      {item.icon}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* LEGAL */}
            <div className="col-span-2 md:col-span-1">
              <h2 className="font-primary text-[28px] tracking-wide text-primary uppercase sm:text-[32px]">
                Legal
              </h2>
              <ul className="mt-3 flex flex-col gap-1.5 font-secondary text-base text-primary/90 sm:text-lg lg:text-xl">
                {LEGAL_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      onMouseEnter={() => prefetch(item.href)}
                      onTouchStart={() => prefetch(item.href)}
                      onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
                      onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
                      onClick={(e) => handleInternalClick(e, item.href)}
                      className={linkClass}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Copyright & Credit Row above divider */}
          <div className="col-span-4 mt-12 flex flex-col gap-2 border-t border-primary/20 pt-6 font-secondary text-sm text-primary/85 sm:mt-16 sm:flex-row sm:items-center sm:justify-between sm:text-base lg:text-lg md:col-span-8 lg:col-span-12">
            <p>&copy; 2027 Sugarmoon Bakehouse</p>
            <p>
              Developed by{" "}
              <a
                href="https://kairosartifex.site"
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={(e) => animateButtonSquash(e.currentTarget)}
                onPointerCancel={(e) => animateButtonRelease(e.currentTarget)}
                onClick={(e) => animateButtonPress(e.currentTarget)}
                className="relative inline-block select-none touch-manipulation after:pointer-events-none after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100"
              >
                kairos.artifex
              </a>
            </p>
          </div>
        </div>

        {/* Full-Width Bottom Edge-Bleed Brand Wordmark */}
        <div
          ref={wordmarkRef}
          className="mt-6 w-full overflow-hidden px-2 will-change-transform sm:mt-8 sm:px-4"
        >
          <p className="w-full translate-y-[10%] text-center font-primary text-[22vw] leading-[0.76] tracking-[0.02em] text-primary uppercase select-none">
            Sugarmoon
          </p>
        </div>
      </div>
      </div>
    </footer>
  );
}
