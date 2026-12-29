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
  tilt3d?: string;
  blurClass?: string;
}

const FLOATING_COOKIES: FloatingCookie[] = [
  // 1. Huge foreground edge-cropped perimeter treats (z-20, shallow DOF blur on closest corner)
  {
    src: "/assets/menu/default/cookie/chocolate-chip.avif",
    alt: "Close-up chocolate chip cookie",
    positionClass: "-top-[8%] -left-[7%] sm:-top-[9%] sm:-left-[4%]",
    sizeClass: "w-44 sm:w-60 lg:w-80",
    layerClass: "z-20",
    rotate: -18,
    deltaRotate: 10,
    lagY: 280,
    tilt3d: "perspective(750px) rotateX(34deg) rotateY(24deg)",
    blurClass: "blur-[2px]",
  },
  {
    src: "/assets/menu/default/brownie/lotus-biscoff.avif",
    alt: "Lotus Biscoff brownie",
    positionClass: "top-[20%] -right-[7%] sm:top-[22%] sm:-right-[4%]",
    sizeClass: "w-32 sm:w-46 lg:w-64",
    layerClass: "z-20",
    rotate: -14,
    deltaRotate: 12,
    lagY: 270,
    tilt3d: "perspective(750px) rotateX(38deg) rotateY(-28deg)",
  },
  {
    src: "/assets/menu/default/cookie/red-velvet.avif",
    alt: "Red Velvet white chocolate cookie",
    positionClass: "-bottom-[6%] left-[4%] sm:left-[7%]",
    sizeClass: "w-32 sm:w-46 lg:w-62",
    layerClass: "z-20",
    rotate: 18,
    deltaRotate: -10,
    lagY: 290,
    tilt3d: "perspective(750px) rotateX(34deg) rotateY(22deg)",
  },
  {
    src: "/assets/menu/default/brownie/classic.avif",
    alt: "Classic dark chocolate brownie",
    positionClass: "-bottom-[6%] -right-[4%] sm:right-[1%]",
    sizeClass: "w-30 sm:w-44 lg:w-56",
    layerClass: "z-20",
    rotate: 12,
    deltaRotate: -8,
    lagY: 260,
    tilt3d: "perspective(750px) rotateX(34deg) rotateY(-20deg)",
  },

  // 2. Midground 3D-tilted client cookies & brownies framing the headline (z-0)
  {
    src: "/assets/menu/default/cookie/lotus-biscoff.avif",
    alt: "Lotus Biscoff cookie",
    positionClass: "top-[4%] left-[31%] sm:left-[35%]",
    sizeClass: "w-16 sm:w-22 lg:w-28",
    layerClass: "z-0",
    rotate: -28,
    deltaRotate: 14,
    lagY: 200,
    tilt3d: "perspective(650px) rotateX(52deg) rotateY(-26deg)",
  },
  {
    src: "/assets/menu/default/brownie/oreo.avif",
    alt: "Oreo fudge brownie",
    positionClass: "top-[8%] right-[22%] sm:right-[26%]",
    sizeClass: "w-18 sm:w-24 lg:w-32",
    layerClass: "z-0",
    rotate: 22,
    deltaRotate: -12,
    lagY: 210,
    tilt3d: "perspective(650px) rotateX(48deg) rotateY(22deg)",
  },
  {
    src: "/assets/menu/default/cookie/nutella.avif",
    alt: "Nutella stuffed cookie",
    positionClass: "-top-[5%] right-[2%] sm:right-[4%]",
    sizeClass: "w-24 sm:w-32 lg:w-44",
    layerClass: "z-0",
    rotate: 18,
    deltaRotate: -10,
    lagY: 220,
    tilt3d: "perspective(700px) rotateX(32deg) rotateY(-20deg)",
  },
  {
    src: "/assets/menu/default/brownie/nutella.avif",
    alt: "Nutella swirl brownie",
    positionClass: "top-[30%] left-[4%] sm:left-[10%]",
    sizeClass: "w-18 sm:w-26 lg:w-32",
    layerClass: "z-0",
    rotate: -18,
    deltaRotate: 12,
    lagY: 190,
    tilt3d: "perspective(650px) rotateX(46deg) rotateY(26deg)",
  },
  {
    src: "/assets/menu/default/cookie/double-chocolate.avif",
    alt: "Double chocolate cookie",
    positionClass: "bottom-[20%] -left-[5%] sm:-left-[3%]",
    sizeClass: "w-22 sm:w-30 lg:w-40",
    layerClass: "z-0",
    rotate: -36,
    deltaRotate: 12,
    lagY: 205,
    tilt3d: "perspective(650px) rotateX(50deg) rotateY(32deg)",
  },
  {
    src: "/assets/menu/default/cookie/red-velvet.avif",
    alt: "Red velvet cookie",
    positionClass: "top-[46%] right-[8%] sm:right-[15%]",
    sizeClass: "w-18 sm:w-26 lg:w-34",
    layerClass: "z-0",
    rotate: -20,
    deltaRotate: 10,
    lagY: 195,
    tilt3d: "perspective(650px) rotateX(45deg) rotateY(-24deg)",
  },
  {
    src: "/assets/menu/default/brownie/classic.avif",
    alt: "Classic brownie",
    positionClass: "hidden sm:block bottom-[6%] left-[32%] sm:left-[34%]",
    sizeClass: "w-18 sm:w-24 lg:w-32",
    layerClass: "z-0",
    rotate: 16,
    deltaRotate: -10,
    lagY: 215,
    tilt3d: "perspective(650px) rotateX(46deg) rotateY(18deg)",
  },
  {
    src: "/assets/menu/default/cookie/double-chocolate.avif",
    alt: "Double chocolate chunk cookie",
    positionClass: "bottom-[8%] right-[22%] sm:right-[27%]",
    sizeClass: "w-22 sm:w-30 lg:w-40",
    layerClass: "z-0",
    rotate: -22,
    deltaRotate: 12,
    lagY: 220,
    tilt3d: "perspective(680px) rotateX(42deg) rotateY(-22deg)",
  },

  // 3. Distant depth-of-field cookies & brownies (z-0, smaller + softly blurred)
  {
    src: "/assets/menu/default/cookie/chocolate-chip.avif",
    alt: "Background chocolate chip cookie",
    positionClass: "hidden md:block top-[26%] left-[24%]",
    sizeClass: "w-16 lg:w-22",
    layerClass: "z-0",
    rotate: 14,
    deltaRotate: -8,
    lagY: 140,
    tilt3d: "perspective(650px) rotateX(40deg) rotateY(18deg)",
    blurClass: "blur-[0.75px]",
  },
  {
    src: "/assets/menu/default/brownie/nutella.avif",
    alt: "Distant Nutella brownie",
    positionClass: "hidden md:block bottom-[26%] left-[23%]",
    sizeClass: "w-14 lg:w-20",
    layerClass: "z-0",
    rotate: -18,
    deltaRotate: 8,
    lagY: 120,
    tilt3d: "perspective(650px) rotateX(48deg) rotateY(-24deg)",
    blurClass: "blur-[1px]",
  },
  {
    src: "/assets/menu/default/cookie/nutella.avif",
    alt: "Distant Nutella cookie",
    positionClass: "hidden md:block top-[26%] right-[24%]",
    sizeClass: "w-14 lg:w-18",
    layerClass: "z-0",
    rotate: 24,
    deltaRotate: -10,
    lagY: 110,
    tilt3d: "perspective(650px) rotateX(44deg) rotateY(22deg)",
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
              sizes="(max-width: 640px) 160px, 320px"
              draggable={false}
              style={cookie.tilt3d ? { transform: cookie.tilt3d } : undefined}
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
