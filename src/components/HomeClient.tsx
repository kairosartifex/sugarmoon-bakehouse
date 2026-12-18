"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { animateButtonPress } from "@/lib/buttonMotion";

gsap.registerPlugin(useGSAP);

export function HomeClient() {
  const heroRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        gsap.set(".hero-line, .hero-cta", { opacity: 1, y: 0, scale: 1 });
        return;
      }

      const tl = gsap.timeline({ delay: 0.35 });

      tl.fromTo(
        ".hero-line",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
        }
      ).fromTo(
        ".hero-cta",
        { y: 18, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: "power3.out",
        },
        "-=0.35"
      );
    },
    { scope: heroRef }
  );

  return (
    <main ref={heroRef} className="site-grid flex-1 place-items-center py-12">
      <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-12">
        <h1 className="flex w-full flex-col items-center gap-3 font-primary text-[clamp(3.5rem,11.5vw,9rem)] leading-[0.92] tracking-[-0.02em] uppercase sm:gap-4">
          <span className="hero-line block text-primary opacity-0">
            Warm, Gooey
          </span>
          <span className="hero-line block text-secondary opacity-0">
            Cookies &amp; Cakes
          </span>
          <span className="hero-line block text-primary opacity-0">
            Shipped Fresh Daily
          </span>
        </h1>

        <Link
          ref={ctaRef}
          href="/menu"
          onClick={() => animateButtonPress(ctaRef.current)}
          className="hero-cta mt-7 inline-flex items-center justify-center rounded-full bg-secondary px-7 py-2 font-primary text-2xl tracking-wide text-primary uppercase opacity-0 sm:mt-8 sm:px-9 sm:py-2.5 sm:text-3xl"
        >
          Shop Now
        </Link>
      </div>
    </main>
  );
}
