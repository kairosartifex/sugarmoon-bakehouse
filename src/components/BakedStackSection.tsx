"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MARQUEE_ROWS = [
  {
    text: "100% EGGLESS • SMALL BATCH • BAKED FRESH DAILY • 100% EGGLESS • SMALL BATCH • BAKED FRESH DAILY •",
    tone: "text-secondary",
    direction: -1,
  },
  {
    text: "CHUNKY COOKIES • FUDGY BROWNIES • NUTELLA BROOKIES • CHUNKY COOKIES • FUDGY BROWNIES • NUTELLA BROOKIES •",
    tone: "text-surface",
    direction: 1,
  },
  {
    text: "KOREAN CREAM CHEESE BUNS • TOO GOOD TO SHARE • KOREAN CREAM CHEESE BUNS • TOO GOOD TO SHARE •",
    tone: "text-secondary",
    direction: -1,
  },
  {
    text: "WARM & GOOEY • HANDCRAFTED IN MUMBAI • SUGARMOON BAKEHOUSE • WARM & GOOEY • HANDCRAFTED IN MUMBAI •",
    tone: "text-surface",
    direction: 1,
  },
] as const;

export function BakedStackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return;

      const rows = gsap.utils.toArray<HTMLElement>("[data-stack-row]", section);
      rows.forEach((row, index) => {
        const dir = index % 2 === 0 ? -1 : 1;
        gsap.fromTo(
          row,
          { xPercent: dir * -4 },
          {
            xPercent: dir * 4,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      });

      if (mascotRef.current) {
        gsap.fromTo(
          mascotRef.current,
          { y: 28, scale: 0.96 },
          {
            y: -18,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="baked-stack"
      ref={sectionRef}
      aria-label="Sugarmoon Bakehouse signature cookie, brownie, and brookie stack"
      className="relative w-full overflow-hidden bg-primary text-surface"
    >
      {/* Top wave transitioning seamlessly from WhySugarmoonSection (#FFE533) into Grape Violet (#3C1955) */}
      <div className="relative -mt-px w-full bg-secondary leading-none">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-14 w-full sm:h-20 md:h-24 lg:h-28"
        >
          <path
            d="M0,44 C180,108 360,112 540,60 C720,8 900,8 1080,62 C1260,116 1350,96 1440,56 L1440,121 L0,121 Z"
            fill="var(--grape-violet)"
          />
        </svg>
      </div>

      {/* Main wave-bounded stage */}
      <div className="relative flex min-h-[540px] w-full items-center justify-center overflow-hidden py-14 sm:min-h-[640px] sm:py-20 md:min-h-[720px] lg:min-h-[780px] lg:py-24">
        {/* Repeating tilted background typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex -rotate-3 scale-110 flex-col justify-center gap-2 sm:gap-3 lg:gap-4"
        >
          {MARQUEE_ROWS.map((row, i) => (
            <div
              key={i}
              data-stack-row
              className={`font-primary whitespace-nowrap text-center text-[clamp(2.85rem,8vw,6.75rem)] leading-[0.9] tracking-[0.04em] uppercase opacity-95 select-none ${row.tone}`}
            >
              {row.text}
            </div>
          ))}
        </div>

        {/* Centered cookie / brownie / brookie stack mascot */}
        <div
          ref={mascotRef}
          className="relative z-10 mx-auto flex items-center justify-center px-4"
        >
          <div className="relative w-[220px] transition-transform duration-500 ease-out hover:-rotate-1 hover:scale-[1.03] sm:w-[270px] md:w-[320px] lg:w-[360px] xl:w-[400px]">
            <Image
              src="/assets/baked-stack/mascot-stack.avif"
              alt="Sugarmoon Bakehouse stacked chocolate chip cookies, fudgy brownies, and Nutella brookie cup mascot"
              width={593}
              height={978}
              sizes="(max-width: 640px) 220px, (max-width: 768px) 270px, (max-width: 1024px) 320px, 400px"
              className="h-auto w-full select-none drop-shadow-[0_24px_36px_rgba(20,6,30,0.5)]"
            />
          </div>
        </div>
      </div>

      {/* Bottom wave transitioning from Grape Violet (#3C1955) into White Lilac (#FAF5FA) for the next section */}
      <div className="relative -mb-px w-full bg-primary leading-none">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-14 w-full sm:h-20 md:h-24 lg:h-28"
        >
          <path
            d="M0,64 C180,12 360,8 540,60 C720,112 900,112 1080,58 C1260,4 1350,24 1440,64 L1440,121 L0,121 Z"
            fill="var(--white-lilac)"
          />
        </svg>
      </div>
    </section>
  );
}
