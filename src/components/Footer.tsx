"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { usePageTransition } from "./PageTransitionContext";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

const CONNECT_LINKS = [
  { label: "Instagram", href: "https://instagram.com/sugarmoon.bakehouse" },
  { label: "Facebook", href: "https://facebook.com" },
  { label: "Whatsapp", href: "https://wa.me/919930167868" },
] as const;

const LEGAL_LINKS = [
  { label: "Privacy", href: "/faq#privacy" },
  { label: "Terms And Conditions", href: "/faq#terms" },
  { label: "Ordering", href: "/faq#ordering" },
  { label: "Cancellation And Refund", href: "/faq#cancellation" },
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
        { yPercent: -24 },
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
          { y: 32 },
          {
            y: 0,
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
    if (
      href.startsWith("/") &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey
    ) {
      e.preventDefault();
      navigate(href, { delayMs: 220 });
    }
  };

  return (
    <footer
      ref={footerRef}
      aria-label="Site footer"
      className="relative w-full overflow-hidden bg-plum-violet text-primary"
    >
      <div
        ref={innerRef}
        className="site-grid pt-24 pb-[calc(6.5rem+env(safe-area-inset-bottom))] will-change-transform sm:pt-32 lg:pt-40 xl:pb-12"
      >
        {/* 3 Link Columns */}
        <div className="col-span-4 grid grid-cols-2 gap-x-8 gap-y-10 md:col-span-8 md:grid-cols-3 lg:col-span-12">
          {/* NAVIGATION */}
          <div>
            <h2 className="font-primary text-2xl tracking-wide text-primary uppercase sm:text-[28px]">
              Navigation
            </h2>
            <ul className="mt-3 flex flex-col gap-1.5 font-secondary text-sm text-primary/90 sm:text-base">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    onMouseEnter={() => prefetch(item.href)}
                    onTouchStart={() => prefetch(item.href)}
                    onClick={(e) => handleInternalClick(e, item.href)}
                    className="inline-block py-0.5 transition-opacity hover:opacity-65"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CONNECT */}
          <div>
            <h2 className="font-primary text-2xl tracking-wide text-primary uppercase sm:text-[28px]">
              Connect
            </h2>
            <ul className="mt-3 flex flex-col gap-1.5 font-secondary text-sm text-primary/90 sm:text-base">
              {CONNECT_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-0.5 transition-opacity hover:opacity-65"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* LEGAL */}
          <div className="col-span-2 md:col-span-1">
            <h2 className="font-primary text-2xl tracking-wide text-primary uppercase sm:text-[28px]">
              Legal
            </h2>
            <ul className="mt-3 flex flex-col gap-1.5 font-secondary text-sm text-primary/90 sm:text-base">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    onMouseEnter={() => prefetch(item.href)}
                    onTouchStart={() => prefetch(item.href)}
                    onClick={(e) => handleInternalClick(e, item.href)}
                    className="inline-block py-0.5 transition-opacity hover:opacity-65"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Giant Full-Width Wordmark */}
        <div
          ref={wordmarkRef}
          className="col-span-4 mt-14 will-change-transform md:col-span-8 md:mt-20 lg:col-span-12 lg:mt-24"
        >
          <p className="w-full text-center font-primary text-[clamp(4.5rem,18.2vw,16.5rem)] leading-[0.82] tracking-[0.02em] text-primary uppercase select-none">
            Sugarmoon
          </p>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="col-span-4 mt-6 flex flex-col gap-2 font-secondary text-xs text-primary/85 sm:mt-8 sm:flex-row sm:items-center sm:justify-between sm:text-sm md:col-span-8 lg:col-span-12">
          <p>&copy; 2027 Sugarmoon Bakehouse</p>
          <p>Developed by kairos.artifex</p>
        </div>
      </div>
    </footer>
  );
}
