"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { buildOrganicWavePath } from "@/lib/wavePath";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TOP_WAVE_PATH = buildOrganicWavePath();

const MARQUEE_ROWS = [
  {
    text: "100% EGGLESS • SMALL BATCH • BAKED FRESH DAILY • 100% EGGLESS • SMALL BATCH •",
    tone: "text-primary",
  },
  {
    text: "CHUNKY COOKIES • FUDGY BROWNIES • NUTELLA BROOKIES • CHUNKY COOKIES •",
    tone: "text-border",
  },
  {
    text: "KOREAN CREAM CHEESE BUNS • TOO GOOD TO SHARE • KOREAN CREAM CHEESE BUNS •",
    tone: "text-primary",
  },
  {
    text: "WARM & GOOEY • HANDCRAFTED IN MUMBAI • SUGARMOON BAKEHOUSE • WARM & GOOEY •",
    tone: "text-border",
  },
] as const;

export function BakedStackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const topWaveRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return;

      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      const scrubAmount = isTouchDevice ? 0.25 : 0.7;

      const rows = gsap.utils.toArray<HTMLElement>("[data-stack-row]", section);
      rows.forEach((row, index) => {
        const dir = index % 2 === 0 ? -1 : 1;
        gsap.fromTo(
          row,
          { xPercent: dir * -5 },
          {
            xPercent: dir * 5,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: scrubAmount,
            },
          }
        );
      });

      if (mascotRef.current) {
        gsap.fromTo(
          mascotRef.current,
          { y: 24 },
          {
            y: -16,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: scrubAmount,
            },
          }
        );
      }

      if (topWaveRef.current) {
        gsap.fromTo(
          topWaveRef.current,
          { xPercent: 0 },
          {
            xPercent: -30,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: scrubAmount,
            },
          }
        );
      }

      ScrollTrigger.refresh();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="baked-stack"
      ref={sectionRef}
      aria-label="Sugarmoon Bakehouse signature cookie, brownie, and brookie stack"
      className="relative z-10 flex min-h-svh w-full flex-col justify-between overflow-x-clip bg-surface pb-28 text-primary sm:pb-36 lg:pb-48"
    >
      {/* Top wave transitioning from WhySugarmoonSection (#FFE533) into light White Lilac (#FAF5FA) */}
      <div className="relative -mt-px w-full overflow-hidden bg-secondary leading-none">
        <div ref={topWaveRef} className="w-[200%] will-change-transform">
          <svg
            viewBox="0 0 2880 220"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="block h-24 w-full sm:h-32 md:h-40 lg:h-48"
          >
            <path d={TOP_WAVE_PATH} fill="var(--white-lilac)" />
          </svg>
        </div>
      </div>

      {/* Full-screen centered stage */}
      <div className="relative flex flex-1 w-full items-center justify-center overflow-x-clip py-16 sm:py-20 lg:py-24">
        {/* Repeating tilted background typography matching hero / why-sugarmoon scale & spacing */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex -rotate-3 scale-105 flex-col justify-center gap-3 sm:gap-4"
        >
          {MARQUEE_ROWS.map((row, i) => (
            <div
              key={i}
              data-stack-row
              className={`font-primary whitespace-nowrap text-center text-[clamp(3.25rem,11vw,9.25rem)] leading-[0.9] tracking-[0.04em] uppercase select-none ${row.tone}`}
            >
              {row.text}
            </div>
          ))}
        </div>

        {/* Centered cookie stack */}
        <div
          ref={mascotRef}
          className="relative z-10 mx-auto flex items-center justify-center px-4"
        >
          <div className="relative w-[240px] sm:w-[290px] md:w-[340px] lg:w-[380px] xl:w-[420px]">
            <Image
              src="/assets/baked-stack/cookie-stack.avif"
              alt="Sugarmoon Bakehouse stacked Lotus Biscoff, Nutella, red velvet, double chocolate, and chocolate chip cookies"
              width={640}
              height={833}
              sizes="(max-width: 640px) 240px, (max-width: 768px) 290px, (max-width: 1024px) 340px, 420px"
              draggable={false}
              className="h-auto w-full select-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
