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
  layerClass: string;
  rotate: number;
  deltaRotate: number;
  lagY: number;
  blurClass?: string;
}

const FLOATING_COOKIES: FloatingCookie[] = [
  // Foreground large cookies (z-20, bigger scale, stronger 1s lag)
  {
    src: "/assets/best_sellers/lotus-biscoff.avif",
    alt: "Lotus Biscoff cookie",
    positionClass: "top-[10%] left-[2%] sm:left-[7%]",
    sizeClass: "w-26 sm:w-36 lg:w-48",
    layerClass: "z-20",
    rotate: -18,
    deltaRotate: 12,
    lagY: 240,
  },
  {
    src: "/assets/best_sellers/red-velvet.avif",
    alt: "Red Velvet white chocolate cookie",
    positionClass: "bottom-[6%] -left-4 sm:left-[3%]",
    sizeClass: "w-28 sm:w-40 lg:w-52",
    layerClass: "z-20",
    rotate: 16,
    deltaRotate: -10,
    lagY: 260,
  },
  {
    src: "/assets/best_sellers/choco-chip-hover.avif",
    alt: "Gooey stacked chocolate chip cookie halves",
    positionClass: "bottom-[7%] -right-3 sm:right-[4%]",
    sizeClass: "w-28 sm:w-40 lg:w-48",
    layerClass: "z-20",
    rotate: -14,
    deltaRotate: 10,
    lagY: 250,
  },

  // Midground cookies (z-0, medium scale, framing headline)
  {
    src: "/assets/best_sellers/choco-chip.avif",
    alt: "Chocolate chip cookie",
    positionClass: "top-[9%] right-[4%] sm:right-[10%]",
    sizeClass: "w-20 sm:w-28 lg:w-36",
    layerClass: "z-0",
    rotate: 22,
    deltaRotate: -14,
    lagY: 185,
  },
  {
    src: "/assets/best_sellers/lotus-biscoff-hover.avif",
    alt: "Broken Lotus Biscoff caramel cookie",
    positionClass: "top-[44%] -right-4 sm:right-[2%]",
    sizeClass: "w-22 sm:w-32 lg:w-38",
    layerClass: "z-0",
    rotate: 18,
    deltaRotate: -12,
    lagY: 175,
  },
  {
    src: "/assets/best_sellers/red-velvet.avif",
    alt: "Red velvet cookie",
    positionClass: "top-[46%] -left-5 sm:left-[1%]",
    sizeClass: "w-20 sm:w-28 lg:w-34",
    layerClass: "z-0",
    rotate: -12,
    deltaRotate: 10,
    lagY: 165,
  },

  // Background depth cookies (z-0, smaller & softly blurred for depth of field)
  {
    src: "/assets/best_sellers/red-velvet-hover.avif",
    alt: "Red velvet cookie halves",
    positionClass: "hidden md:block top-[20%] left-[25%]",
    sizeClass: "w-18 lg:w-22",
    layerClass: "z-0",
    rotate: 14,
    deltaRotate: -8,
    lagY: 120,
    blurClass: "blur-[1.5px]",
  },
  {
    src: "/assets/best_sellers/lotus-biscoff.avif",
    alt: "Lotus Biscoff cookie in background",
    positionClass: "hidden md:block bottom-[16%] right-[24%]",
    sizeClass: "w-18 lg:w-24",
    layerClass: "z-0",
    rotate: -24,
    deltaRotate: 10,
    lagY: 130,
    blurClass: "blur-[1.5px]",
  },
];

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero) return;

      const cookies = gsap.utils.toArray<HTMLElement>("[data-hero-cookie]", hero);
      cookies.forEach((cookie) => {
        const rotate = Number(cookie.dataset.rotate || 0);
        gsap.set(cookie, { rotation: rotate });
      });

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
      cookies.forEach((cookie) => {
        const lagY = Number(cookie.dataset.lagY || 160);
        const rotate = Number(cookie.dataset.rotate || 0);
        const deltaRotate = Number(cookie.dataset.deltaRotate || 0);
        gsap.fromTo(
          cookie,
          { y: 0, rotation: rotate },
          {
            y: lagY,
            rotation: rotate + deltaRotate,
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
      className="site-grid relative z-10 min-h-svh place-items-center overflow-x-clip bg-plum-violet py-24"
    >
      {/* Floating Cookies across depth planes (no vertical overflow clipping at bottom seam) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        {FLOATING_COOKIES.map((cookie, idx) => (
          <div
            key={idx}
            data-hero-cookie
            data-lag-y={cookie.lagY}
            data-rotate={cookie.rotate}
            data-delta-rotate={cookie.deltaRotate}
            className={`absolute opacity-0 will-change-transform ${cookie.layerClass} ${cookie.positionClass} ${cookie.sizeClass} ${cookie.blurClass ?? ""}`}
          >
            <Image
              src={cookie.src}
              alt={cookie.alt}
              width={640}
              height={640}
              sizes="(max-width: 640px) 112px, 208px"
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
