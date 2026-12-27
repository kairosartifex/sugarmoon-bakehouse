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
import { usePageTransition } from "./PageTransitionContext";

gsap.registerPlugin(ScrollTrigger, useGSAP);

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
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6 sm:h-7 sm:w-7"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6 sm:h-7 sm:w-7"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/919930167868",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6 sm:h-7 sm:w-7"
        aria-hidden="true"
      >
        <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
        <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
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
    "inline-block py-0.5 select-none touch-manipulation transition-opacity hover:opacity-65";

  return (
    <footer
      ref={footerRef}
      aria-label="Site footer"
      className="relative w-full overflow-hidden bg-plum-violet text-primary"
    >
      <div
        ref={innerRef}
        className="flex flex-col pt-20 will-change-transform sm:pt-28 lg:pt-36"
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
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary/25 text-primary select-none touch-manipulation transition-colors hover:bg-primary/10"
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
                className="inline-block underline decoration-primary/40 underline-offset-4 select-none touch-manipulation transition-opacity hover:opacity-65"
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
    </footer>
  );
}
