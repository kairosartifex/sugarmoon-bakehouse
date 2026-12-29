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
  // 1. Huge foreground edge-cropped perimeter treats (z-20, shallow DOF blur on closest corner)
  {
    src: "/assets/hero/choco-chip-angled.avif",
    alt: "Close-up chocolate chip cookie",
    positionClass: "-top-[6%] -left-[7%] sm:-top-[8%] sm:-left-[4%]",
    sizeClass: "w-36 sm:w-52 lg:w-72",
    layerClass: "z-20",
    rotate: -18,
    deltaRotate: 10,
    lagY: 280,
    blurClass: "blur-[2px]",
  },
  {
    src: "/assets/hero/biscoff-brownie-angled.avif",
    alt: "Tilted Lotus Biscoff brownie",
    positionClass: "top-[16%] -right-[8%] sm:top-[18%] sm:-right-[5%]",
    sizeClass: "w-34 sm:w-48 lg:w-68",
    layerClass: "z-20",
    rotate: -14,
    deltaRotate: 12,
    lagY: 270,
  },
  {
    src: "/assets/hero/red-velvet-angled.avif",
    alt: "Tilted Red Velvet white chocolate cookie",
    positionClass: "-bottom-[5%] left-[4%] sm:-bottom-[6%] sm:left-[8%]",
    sizeClass: "w-32 sm:w-48 lg:w-64",
    layerClass: "z-20",
    rotate: 18,
    deltaRotate: -10,
    lagY: 290,
  },
  {
    src: "/assets/hero/classic-brownie-angled.avif",
    alt: "Fudge dark chocolate brownie",
    positionClass: "-bottom-[6%] -right-[4%] sm:-bottom-[8%] sm:right-[2%]",
    sizeClass: "w-30 sm:w-44 lg:w-58",
    layerClass: "z-20",
    rotate: 12,
    deltaRotate: -8,
    lagY: 260,
  },

  // 2. Midground 3D angled cookies & brownies framing the headline (z-0)
  {
    src: "/assets/hero/biscoff-cookie-angled.avif",
    alt: "Angled Lotus Biscoff cookie",
    positionClass: "top-[3%] left-[34%] sm:left-[37%]",
    sizeClass: "w-18 sm:w-24 lg:w-32",
    layerClass: "z-0",
    rotate: -52,
    deltaRotate: 14,
    lagY: 200,
  },
  {
    src: "/assets/hero/oreo-brownie-angled.avif",
    alt: "Angled Oreo fudge brownie",
    positionClass: "top-[9%] right-[24%] sm:right-[28%]",
    sizeClass: "w-20 sm:w-28 lg:w-36",
    layerClass: "z-0",
    rotate: 28,
    deltaRotate: -12,
    lagY: 210,
  },
  {
    src: "/assets/hero/choco-chip-angled.avif",
    alt: "Chocolate chip cookie",
    positionClass: "-top-[4%] right-[3%] sm:right-[5%]",
    sizeClass: "w-24 sm:w-32 lg:w-44",
    layerClass: "z-0",
    rotate: 22,
    deltaRotate: -10,
    lagY: 220,
  },
  {
    src: "/assets/hero/biscoff-cookie-angled.avif",
    alt: "Side-angled Lotus Biscoff cookie",
    positionClass: "top-[38%] left-[6%] sm:left-[13%]",
    sizeClass: "w-20 sm:w-26 lg:w-34",
    layerClass: "z-0",
    rotate: -42,
    deltaRotate: 14,
    lagY: 190,
  },
  {
    src: "/assets/hero/red-velvet-angled.avif",
    alt: "Side-angled Red Velvet cookie",
    positionClass: "bottom-[16%] -left-[6%] sm:-left-[3%]",
    sizeClass: "w-22 sm:w-28 lg:w-36",
    layerClass: "z-0",
    rotate: -58,
    deltaRotate: 12,
    lagY: 205,
  },
  {
    src: "/assets/hero/oreo-brownie-angled.avif",
    alt: "Floating Oreo brownie",
    positionClass: "top-[34%] right-[14%] sm:right-[18%]",
    sizeClass: "w-22 sm:w-30 lg:w-38",
    layerClass: "z-0",
    rotate: -20,
    deltaRotate: 10,
    lagY: 195,
  },
  {
    src: "/assets/hero/classic-brownie-angled.avif",
    alt: "Tilted classic fudge brownie",
    positionClass: "bottom-[10%] right-[24%] sm:right-[30%]",
    sizeClass: "w-24 sm:w-34 lg:w-44",
    layerClass: "z-0",
    rotate: -24,
    deltaRotate: 12,
    lagY: 215,
  },
  {
    src: "/assets/hero/biscoff-brownie-angled.avif",
    alt: "Lotus Biscoff brownie",
    positionClass: "hidden md:block -bottom-[8%] left-[52%]",
    sizeClass: "w-28 lg:w-38",
    layerClass: "z-0",
    rotate: 16,
    deltaRotate: -10,
    lagY: 225,
  },

  // 3. Distant depth-of-field cookies & brownies (z-0, smaller + softly blurred)
  {
    src: "/assets/hero/choco-chip-angled.avif",
    alt: "Background chocolate chip cookie",
    positionClass: "hidden md:block top-[32%] left-[37%]",
    sizeClass: "w-20 lg:w-28",
    layerClass: "z-0",
    rotate: 12,
    deltaRotate: -8,
    lagY: 140,
    blurClass: "blur-[0.75px]",
  },
  {
    src: "/assets/hero/classic-brownie-angled.avif",
    alt: "Distant fudge brownie",
    positionClass: "hidden md:block bottom-[28%] left-[30%]",
    sizeClass: "w-14 lg:w-20",
    layerClass: "z-0",
    rotate: -18,
    deltaRotate: 8,
    lagY: 120,
    blurClass: "blur-[1px]",
  },
  {
    src: "/assets/hero/red-velvet-angled.avif",
    alt: "Distant red velvet cookie",
    positionClass: "hidden md:block bottom-[32%] left-[46%]",
    sizeClass: "w-12 lg:w-18",
    layerClass: "z-0",
    rotate: 24,
    deltaRotate: -10,
    lagY: 110,
    blurClass: "blur-[1.25px]",
  },

  // 4. Scattered floating dark chocolate chips
  {
    src: "/assets/hero/choco-chip-crumb.avif",
    alt: "Floating dark chocolate chip",
    positionClass: "top-[21%] left-[23%]",
    sizeClass: "w-4 sm:w-5 lg:w-6",
    layerClass: "z-0",
    rotate: 25,
    deltaRotate: -30,
    lagY: 165,
  },
  {
    src: "/assets/hero/choco-chip-crumb.avif",
    alt: "Floating dark chocolate chip",
    positionClass: "top-[16%] left-[55%]",
    sizeClass: "w-4 sm:w-5 lg:w-6",
    layerClass: "z-0",
    rotate: -35,
    deltaRotate: 28,
    lagY: 155,
  },
  {
    src: "/assets/hero/choco-chip-crumb.avif",
    alt: "Floating dark chocolate chip",
    positionClass: "top-[64%] left-[17%]",
    sizeClass: "w-4 sm:w-5 lg:w-6",
    layerClass: "z-0",
    rotate: 45,
    deltaRotate: -25,
    lagY: 170,
  },
  {
    src: "/assets/hero/choco-chip-crumb.avif",
    alt: "Floating dark chocolate chip",
    positionClass: "hidden md:block top-[37%] left-[60%]",
    sizeClass: "w-4 lg:w-5",
    layerClass: "z-0",
    rotate: -20,
    deltaRotate: 32,
    lagY: 145,
  },
  {
    src: "/assets/hero/choco-chip-crumb.avif",
    alt: "Floating dark chocolate chip",
    positionClass: "hidden md:block bottom-[19%] right-[28%]",
    sizeClass: "w-4 lg:w-5",
    layerClass: "z-0",
    rotate: 60,
    deltaRotate: -28,
    lagY: 160,
  },
  {
    src: "/assets/hero/choco-chip-crumb.avif",
    alt: "Floating dark chocolate chip",
    positionClass: "bottom-[25%] right-[6%]",
    sizeClass: "w-4 sm:w-5 lg:w-6",
    layerClass: "z-0",
    rotate: -48,
    deltaRotate: 24,
    lagY: 175,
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
      className="site-grid relative z-0 min-h-svh place-items-center overflow-x-clip py-24"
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
              sizes="(max-width: 640px) 144px, 288px"
              draggable={false}
              className="h-auto w-full drop-shadow-[2px_6px_14px_oklch(22.73%_0.0038_286.09/0.12)] select-none"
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
