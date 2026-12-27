"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Button } from "./Button";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface FloatingCookie {
  src: string;
  alt: string;
  positionClass: string;
  sizeClass: string;
  rotate: number;
  lagY: number;
  blurClass?: string;
}

const FLOATING_COOKIES: FloatingCookie[] = [
  {
    src: "/assets/best_sellers/choco-chip.avif",
    alt: "Chocolate chip cookie",
    positionClass: "top-[13%] left-[5%] sm:left-[11%]",
    sizeClass: "w-16 sm:w-24 lg:w-28",
    rotate: -14,
    lagY: 160,
  },
  {
    src: "/assets/best_sellers/red-velvet-hover.avif",
    alt: "Red velvet cookie halves",
    positionClass: "hidden md:block top-[21%] left-[23%]",
    sizeClass: "w-16 lg:w-20",
    rotate: 12,
    lagY: 220,
    blurClass: "blur-[1px]",
  },
  {
    src: "/assets/best_sellers/lotus-biscoff.avif",
    alt: "Lotus Biscoff cookie",
    positionClass: "top-[10%] right-[6%] sm:right-[13%]",
    sizeClass: "w-16 sm:w-24 lg:w-28",
    rotate: 14,
    lagY: 180,
  },
  {
    src: "/assets/best_sellers/red-velvet.avif",
    alt: "Red velvet white chocolate cookie",
    positionClass: "top-[47%] -left-4 sm:left-[3%]",
    sizeClass: "w-16 sm:w-24 lg:w-28",
    rotate: -8,
    lagY: 140,
  },
  {
    src: "/assets/best_sellers/choco-chip-hover.avif",
    alt: "Gooey chocolate chip cookie halves",
    positionClass: "top-[43%] -right-4 sm:right-[3%]",
    sizeClass: "w-18 sm:w-24 lg:w-28",
    rotate: 16,
    lagY: 190,
  },
  {
    src: "/assets/best_sellers/lotus-biscoff-hover.avif",
    alt: "Broken Lotus Biscoff cookie",
    positionClass: "bottom-[12%] left-[4%] sm:left-[10%]",
    sizeClass: "w-20 sm:w-28 lg:w-32",
    rotate: 12,
    lagY: 150,
  },
  {
    src: "/assets/best_sellers/choco-chip.avif",
    alt: "Chunky chocolate chip cookie",
    positionClass: "hidden md:block bottom-[8%] right-[21%]",
    sizeClass: "w-18 lg:w-24",
    rotate: -12,
    lagY: 210,
    blurClass: "blur-[1px]",
  },
  {
    src: "/assets/best_sellers/red-velvet-hover.avif",
    alt: "Red velvet cookie",
    positionClass: "bottom-[13%] right-[4%] sm:right-[10%]",
    sizeClass: "w-18 sm:w-24 lg:w-28",
    rotate: -8,
    lagY: 170,
  },
];

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        gsap.set(".hero-line, .hero-cta, [data-hero-cookie]", {
          opacity: 1,
          y: 0,
          scale: 1,
        });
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
      )
        .fromTo(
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
        )
        .fromTo(
          "[data-hero-cookie]",
          { scale: 0.7, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.65,
            stagger: 0.06,
            ease: "back.out(1.4)",
          },
          "-=0.55"
        );

      // 1-second lagged scroll inertia: cookies hold briefly on scroll up/down then catch up smoothly
      const cookies = gsap.utils.toArray<HTMLElement>("[data-hero-cookie]", hero);
      cookies.forEach((cookie) => {
        const lagY = Number(cookie.dataset.lagY || 160);
        gsap.fromTo(
          cookie,
          { y: 0 },
          {
            y: lagY,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    },
    { scope: heroRef }
  );

  return (
    <section
      ref={heroRef}
      className="site-grid relative min-h-svh place-items-center overflow-x-clip bg-plum-violet py-24"
    >
      {/* Floating Best-Seller Cookies with 1s scroll-lag inertia */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {FLOATING_COOKIES.map((cookie, idx) => (
          <div
            key={idx}
            data-hero-cookie
            data-lag-y={cookie.lagY}
            style={{ transform: `rotate(${cookie.rotate}deg)` }}
            className={`absolute opacity-0 will-change-transform ${cookie.positionClass} ${cookie.sizeClass} ${cookie.blurClass ?? ""}`}
          >
            <Image
              src={cookie.src}
              alt={cookie.alt}
              width={640}
              height={640}
              sizes="(max-width: 640px) 80px, 128px"
              draggable={false}
              className="h-auto w-full select-none"
            />
          </div>
        ))}
      </div>

      {/* Main Hero Copy & CTA */}
      <div className="relative z-10 col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-12">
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

        <Button
          href="/menu"
          variant="secondary"
          className="hero-cta mt-7 opacity-0 sm:mt-8"
        >
          Shop Now
        </Button>
      </div>
    </section>
  );
}
