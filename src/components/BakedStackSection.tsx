"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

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
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-surface text-primary"
    >
      {/* Top cookie bite marks transitioning from WhySugarmoonSection (#FFE533) into light White Lilac (#FAF5FA) */}
      <div className="relative -mt-px w-full bg-secondary leading-none">
        <svg
          viewBox="0 0 1440 88"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-12 w-full sm:h-16 md:h-20 lg:h-24"
        >
          <path
            d="M0,89 L0,14 A62,48 0 0,0 120,16 A52,40 0 0,0 220,12 A74,56 0 0,0 364,18 A56,42 0 0,0 472,14 A68,52 0 0,0 604,16 A50,38 0 0,0 702,12 A76,58 0 0,0 850,18 A58,44 0 0,0 962,14 A66,50 0 0,0 1090,16 A52,40 0 0,0 1190,12 A70,54 0 0,0 1326,18 A60,46 0 0,0 1440,14 L1440,89 Z"
            fill="var(--white-lilac)"
          />
        </svg>
      </div>

      {/* Full-screen centered stage */}
      <div className="relative flex flex-1 w-full items-center justify-center overflow-hidden py-10 sm:py-12 lg:py-14">
        {/* Repeating tilted background typography matching hero / why-sugarmoon scale & spacing */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex -rotate-3 scale-110 flex-col justify-center gap-3 sm:gap-4"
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

        {/* Centered cookie / brownie / brookie stack mascot */}
        <div
          ref={mascotRef}
          className="relative z-10 mx-auto flex items-center justify-center px-4"
        >
          <div className="relative w-[240px] transition-transform duration-500 ease-out hover:-rotate-1 hover:scale-[1.03] sm:w-[290px] md:w-[340px] lg:w-[380px] xl:w-[420px]">
            <Image
              src="/assets/baked-stack/mascot-stack.avif"
              alt="Sugarmoon Bakehouse stacked chocolate chip cookies, fudgy brownies, and Nutella brookie cup mascot"
              width={593}
              height={978}
              sizes="(max-width: 640px) 240px, (max-width: 768px) 290px, (max-width: 1024px) 340px, 420px"
              className="h-auto w-full select-none drop-shadow-[0_24px_32px_rgba(60,25,85,0.24)]"
            />
          </div>
        </div>
      </div>

      {/* Bottom cookie bite marks transitioning from White Lilac (#FAF5FA) into Grape Violet (#3C1955) */}
      <div className="relative -mb-px w-full bg-surface leading-none">
        <svg
          viewBox="0 0 1440 88"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-12 w-full sm:h-16 md:h-20 lg:h-24"
        >
          <path
            d="M0,89 L0,74 A62,48 0 0,1 120,72 A52,40 0 0,1 220,76 A74,56 0 0,1 364,70 A56,42 0 0,1 472,74 A68,52 0 0,1 604,72 A50,38 0 0,1 702,76 A76,58 0 0,1 850,70 A58,44 0 0,1 962,74 A66,50 0 0,1 1090,72 A52,40 0 0,1 1190,76 A70,54 0 0,1 1326,70 A60,46 0 0,1 1440,74 L1440,89 Z"
            fill="var(--grape-violet)"
          />
        </svg>
      </div>
    </section>
  );
}
